import sys
import os
import asyncio
import datetime
from datetime import timezone
import pandas as pd

sys.path.insert(0, os.path.abspath('Market-OS/backend'))
from app.execution.ctrader_gateway import CTraderGateway

CLIENT_ID = '43796_NUbyz1CxFRhD01Tm0Jqc1hMVHd4ubgk5lZQcwtftpuH5zJozj1'
CLIENT_SECRET = 'j9WYsJ4mG80iyHKbale8Fuxx75fO9eaMuUoOhrZWSlCS653C9C'
TOKEN = 'X2PjO7w-bEXwBQl0xiyfdExZ8zrQQGpHRBQA_S2xRD8'
CTID_ID = 49127263

async def main():
    gw = CTraderGateway(CLIENT_ID, CLIENT_SECRET, is_demo=True)
    await gw.connect()
    await gw.authorize_account(CTID_ID, TOKEN)

    symbols_raw = await gw.get_symbols(CTID_ID)
    sym_map = {s['id']: s['name'] for s in symbols_raw}

    from ctrader_open_api.messages.OpenApiMessages_pb2 import ProtoOADealListReq
    import time
    week_start_dt = datetime.datetime(2026, 11, 16, 0, 0, 0, tzinfo=timezone.utc)
    week_start_ms = int(week_start_dt.timestamp() * 1000)

    msg_id = gw._next_msg_id()
    req = ProtoOADealListReq()
    req.ctidTraderAccountId = CTID_ID
    req.fromTimestamp = week_start_ms
    req.toTimestamp = int((time.time() + 86400) * 1000)
    req.maxRows = 200

    fut = gw._register_future(msg_id)
    gw._send(req, clientMsgId=msg_id)
    res = await asyncio.wait_for(fut, timeout=15)

    all_closed = []
    for d in res.deal:
        if d.HasField('closePositionDetail'):
            gross = d.closePositionDetail.grossProfit / 100.0
            entry = d.closePositionDetail.entryPrice
            exit_p = d.executionPrice
            sym = sym_map.get(d.symbolId, "UNKNOWN")
            ts = datetime.datetime.fromtimestamp(d.executionTimestamp / 1000.0, tz=timezone.utc)
            comm = getattr(d, 'commission', 0) / 100.0
            net = gross + comm
            all_closed.append({
                'deal_id': d.dealId,
                'pos_id': d.positionId,
                'instrument': sym,
                'date': ts.strftime('%Y-%m-%d'),
                'ts': ts,
                'gross': gross,
                'comm': comm,
                'net_usd': net
            })

    await gw.disconnect()

    df = pd.DataFrame(all_closed).sort_values('ts').reset_index(drop=True)
    print("Total live deals fetched:", len(df))

    # 1. ACTUAL LIVE RESULTS (No Filter / Churn Allowed)
    tot_net_actual = df['net_usd'].sum()
    wr_actual = (len(df[df['net_usd'] > 0]) / len(df)) * 100

    # 2. ADDITION BY SUBTRACTION SIMULATION ON THIS WEEK'S TRADES:
    # Rule 1: Max 1 trade per instrument per day (first trade taken each day)
    # Rule 2: Exclude hyper-churn USTEC intraday re-entries
    df_1perday = df.drop_duplicates(subset=['instrument', 'date'], keep='first').copy()
    tot_net_1perday = df_1perday['net_usd'].sum()
    wr_1perday = (len(df_1perday[df_1perday['net_usd'] > 0]) / len(df_1perday)) * 100

    # Rule 3: Addition by Subtraction (AUDUSD swing + 1 trade/day on XAUUSD, completely eliminating index churn)
    df_abs_live = df[df['instrument'] != 'USTEC'].drop_duplicates(subset=['instrument', 'date'], keep='first').copy()
    tot_net_abs = df_abs_live['net_usd'].sum()
    wr_abs = (len(df_abs_live[df_abs_live['net_usd'] > 0]) / len(df_abs_live)) * 100

    print("\n" + "=" * 70)
    print("THIS WEEK'S LIVE PERFORMANCE vs 'ADDITION BY SUBTRACTION'")
    print("=" * 70)
    print(f"1. ACTUAL LIVE (50 trades, 33 USTEC churn):")
    print(f"   Trades: {len(df)} | Win Rate: {wr_actual:.1f}% | Net PnL: ${tot_net_actual:+,.2f} USD")
    print(f"\n2. WITH 1-TRADE-PER-DAY ENFORCEMENT:")
    print(f"   Trades: {len(df_1perday)} | Win Rate: {wr_1perday:.1f}% | Net PnL: ${tot_net_1perday:+,.2f} USD")
    print(f"\n3. WITH 'ADDITION BY SUBTRACTION' (Quality FX/Gold + No Index Churn):")
    print(f"   Trades: {len(df_abs_live)} | Win Rate: {wr_abs:.1f}% | Net PnL: ${tot_net_abs:+,.2f} USD")

if __name__ == '__main__':
    asyncio.run(main())
