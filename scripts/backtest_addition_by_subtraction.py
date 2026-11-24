import sys
import os
import sqlite3
import pandas as pd
import numpy as np
import datetime
from datetime import timezone

sys.path.insert(0, os.path.abspath('Market-OS/backend'))

# 1. Fetch all live cTrader deals from OpenAPI to have complete real-world ground truth
async def fetch_all_ctrader_deals():
    from app.execution.ctrader_gateway import CTraderGateway
    CLIENT_ID = '43796_NUbyz1CxFRhD01Tm0Jqc1hMVHd4ubgk5lZQcwtftpuH5zJozj1'
    CLIENT_SECRET = 'j9WYsJ4mG80iyHKbale8Fuxx75fO9eaMuUoOhrZWSlCS653C9C'
    TOKEN = 'X2PjO7w-bEXwBQl0xiyfdExZ8zrQQGpHRBQA_S2xRD8'
    CTID_ID = 49127263

    gw = CTraderGateway(CLIENT_ID, CLIENT_SECRET, is_demo=True)
    await gw.connect()
    await gw.authorize_account(CTID_ID, TOKEN)

    symbols_raw = await gw.get_symbols(CTID_ID)
    sym_map = {s['id']: s['name'] for s in symbols_raw}

    from ctrader_open_api.messages.OpenApiMessages_pb2 import ProtoOADealListReq
    import time
    
    # Fetch all deals since Nov 1, 2026
    start_dt = datetime.datetime(2026, 11, 1, 0, 0, 0, tzinfo=timezone.utc)
    start_ms = int(start_dt.timestamp() * 1000)

    msg_id = gw._next_msg_id()
    req = ProtoOADealListReq()
    req.ctidTraderAccountId = CTID_ID
    req.fromTimestamp = start_ms
    req.toTimestamp = int((time.time() + 86400) * 1000)
    req.maxRows = 500

    fut = gw._register_future(msg_id)
    gw._send(req, clientMsgId=msg_id)
    res = await asyncio.wait_for(fut, timeout=20)

    closed_deals = []
    for d in res.deal:
        if d.HasField('closePositionDetail'):
            gross = d.closePositionDetail.grossProfit / 100.0
            entry = d.closePositionDetail.entryPrice
            exit_p = d.executionPrice
            sym = sym_map.get(d.symbolId, "UNKNOWN")
            ts = datetime.datetime.fromtimestamp(d.executionTimestamp / 1000.0, tz=timezone.utc)
            comm = getattr(d, 'commission', 0) / 100.0
            net = gross + comm

            closed_deals.append({
                'deal_id': d.dealId,
                'pos_id': d.positionId,
                'instrument': sym,
                'entry_price': entry,
                'exit_price': exit_p,
                'gross_profit_usd': gross,
                'commission_usd': comm,
                'net_profit_usd': net,
                'timestamp': ts,
                'hour_utc': ts.hour,
                'date': ts.date().isoformat()
            })

    await gw.disconnect()
    return pd.DataFrame(closed_deals)

import asyncio
loop = asyncio.new_event_loop()
asyncio.set_event_loop(loop)
try:
    df_ctrader = loop.run_until_complete(fetch_all_ctrader_deals())
    print(f"Loaded {len(df_ctrader)} closed deals directly from cTrader OpenAPI.")
except Exception as e:
    print(f"Warning fetching cTrader deals: {e}")
    df_ctrader = pd.DataFrame()

# 2. Also load historical trade_records from local SQLite database (Account #7 / Account #1)
conn = sqlite3.connect(r'Market-OS\backend\market_os.db')
query = """
SELECT 
    tr.id,
    ss.instrument,
    ss.direction,
    tr.actual_entry as entry_price,
    tr.exit_price,
    tr.pnl_r,
    tr.pnl_pips,
    tr.outcome,
    tr.entry_timestamp,
    tr.exit_timestamp,
    ss.confidence_score,
    ss.continuation_prob,
    ss.session,
    ss.setup_thesis
FROM trade_records tr
JOIN setup_snapshots ss ON tr.setup_snapshot_id = ss.id
WHERE tr.lifecycle_state = 'CLOSED' AND tr.entry_timestamp IS NOT NULL
ORDER BY tr.entry_timestamp ASC
"""
df_db = pd.read_sql_query(query, conn)
conn.close()
print(f"Loaded {len(df_db)} closed trades from local database.")

# 3. Standardize and Analyze Simulation
def evaluate_portfolio(df, pnl_col='net_profit_usd', title="Strategy"):
    if df.empty:
        return {
            'strategy': title,
            'trades': 0, 'wins': 0, 'losses': 0, 'win_rate': 0.0,
            'net_profit': 0.0, 'profit_factor': 0.0, 'expectancy': 0.0,
            'max_drawdown': 0.0
        }
    
    n_trades = len(df)
    wins = df[df[pnl_col] > 0]
    losses = df[df[pnl_col] < 0]
    n_wins = len(wins)
    n_losses = len(losses)
    wr = (n_wins / n_trades) * 100 if n_trades > 0 else 0
    tot_net = df[pnl_col].sum()
    win_sum = wins[pnl_col].sum()
    loss_sum = abs(losses[pnl_col].sum())
    pf = (win_sum / loss_sum) if loss_sum > 0 else (99.0 if win_sum > 0 else 0.0)
    exp = (tot_net / n_trades) if n_trades > 0 else 0.0

    # Max Drawdown calculation
    equity_curve = df[pnl_col].cumsum()
    peak = equity_curve.cummax()
    dd = peak - equity_curve
    max_dd = dd.max() if len(dd) > 0 else 0.0

    return {
        'strategy': title,
        'trades': n_trades,
        'wins': n_wins,
        'losses': n_losses,
        'win_rate': round(wr, 1),
        'net_profit': round(tot_net, 2),
        'profit_factor': round(pf, 2),
        'expectancy': round(exp, 2),
        'max_drawdown': round(max_dd, 2)
    }

print("\n" + "=" * 80)
print("PART 1: REAL CTRADER BROKER DATA (SINCE MIGRATION)")
print("=" * 80)

if not df_ctrader.empty:
    df_ctrader['timestamp'] = pd.to_datetime(df_ctrader['timestamp'])
    df_ctrader = df_ctrader.sort_values('timestamp').reset_index(drop=True)

    # Strategy 0: Baseline (All Real Broker Trades)
    res_base = evaluate_portfolio(df_ctrader, 'net_profit_usd', 'Baseline (All Live Deals)')

    # Strategy 1: Addition by Subtraction — Max 1 Trade Per Day Per Instrument
    # Keep only the FIRST trade of each day for each instrument (eliminates revenge churn)
    df_1perday = df_ctrader.drop_duplicates(subset=['date', 'instrument'], keep='first').copy()
    res_1perday = evaluate_portfolio(df_1perday, 'net_profit_usd', 'Filter 1: Max 1 Trade/Day Per Instrument')

    # Strategy 2: Addition by Subtraction — Prime Trading Hours Only (London/NY: 07:00-20:00 UTC)
    # Exclude off-hours Asian chop on indices/metals
    df_prime = df_ctrader[df_ctrader['hour_utc'].between(7, 20)].copy()
    res_prime = evaluate_portfolio(df_prime, 'net_profit_usd', 'Filter 2: Prime Sessions (07:00-20:00 UTC)')

    # Strategy 3: Addition by Subtraction — Combined (1 Trade/Day + Prime Sessions)
    df_combined = df_prime.drop_duplicates(subset=['date', 'instrument'], keep='first').copy()
    res_combined = evaluate_portfolio(df_combined, 'net_profit_usd', 'Filter 3: Combined (1/Day + Prime Sessions)')

    # Strategy 4: High-Performance Core (AUDUSD + USTEC disciplined 1/day)
    df_core = df_combined[df_combined['instrument'].isin(['AUDUSD', 'US100', 'USTEC'])].copy()
    res_core = evaluate_portfolio(df_core, 'net_profit_usd', 'Filter 4: Core Assets Only (AUDUSD + USTEC 1/day)')

    ctrader_summary = pd.DataFrame([res_base, res_1perday, res_prime, res_combined, res_core])
    print(ctrader_summary.to_string(index=False))

    # Instrument level comparison for Filter 3 (Combined)
    print("\n--- Instrument Breakdown: Baseline vs. Filter 3 (Combined) ---")
    base_inst = df_ctrader.groupby('instrument')['net_profit_usd'].agg(['count', 'sum']).rename(columns={'count': 'baseline_trades', 'sum': 'baseline_net'})
    comb_inst = df_combined.groupby('instrument')['net_profit_usd'].agg(['count', 'sum']).rename(columns={'count': 'filtered_trades', 'sum': 'filtered_net'})
    inst_comp = pd.concat([base_inst, comb_inst], axis=1).fillna(0)
    print(inst_comp.to_string())

print("\n" + "=" * 80)
print("PART 2: HISTORICAL DATABASE BACKTEST (WITH QUANT CONFIDENCE SCORES)")
print("=" * 80)

if not df_db.empty:
    df_db['entry_timestamp'] = pd.to_datetime(df_db['entry_timestamp'])
    df_db['date'] = df_db['entry_timestamp'].dt.date.astype(str)
    df_db['hour_utc'] = df_db['entry_timestamp'].dt.hour
    pnl_c = 'pnl_r'

    res_db_base = evaluate_portfolio(df_db, pnl_c, 'Baseline (All Historical Setups)')

    # Score Filter: Score >= 75.0
    df_db_score75 = df_db[df_db['confidence_score'] >= 75.0].copy() if 'confidence_score' in df_db.columns else df_db
    res_db_score75 = evaluate_portfolio(df_db_score75, pnl_c, 'Filter A: Score >= 75.0')

    # Score Filter: Score >= 80.0 (Elite setups only)
    df_db_score80 = df_db[df_db['confidence_score'] >= 80.0].copy() if 'confidence_score' in df_db.columns else df_db
    res_db_score80 = evaluate_portfolio(df_db_score80, pnl_c, 'Filter B: Elite Score >= 80.0')

    # Filter C: 1 Trade/Day Max
    df_db_1perday = df_db.drop_duplicates(subset=['date', 'instrument'], keep='first').copy()
    res_db_1perday = evaluate_portfolio(df_db_1perday, pnl_c, 'Filter C: Max 1 Trade/Day Per Asset')

    # Filter D: Addition by Subtraction Ensemble (Score >= 75 + 1/Day + Prime Sessions)
    df_db_ensemble = df_db[(df_db['confidence_score'] >= 75.0) & (df_db['hour_utc'].between(7, 20))].copy()
    df_db_ensemble = df_db_ensemble.drop_duplicates(subset=['date', 'instrument'], keep='first')
    res_db_ensemble = evaluate_portfolio(df_db_ensemble, pnl_c, 'Filter D: Full Addition by Subtraction Ensemble')

    db_summary = pd.DataFrame([res_db_base, res_db_score75, res_db_score80, res_db_1perday, res_db_ensemble])
    print(db_summary.to_string(index=False))
