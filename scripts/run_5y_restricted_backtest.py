import os
import sys
import datetime
import time
import pandas as pd

sys.path.insert(0, os.path.abspath('backend'))
from app.database import SessionLocal
from app.models import PriceCache
from app.engine import DecisionIntelligenceEngine
from app.data_fetcher import get_pip_multiplier


def analyze_portfolio(df, title="Portfolio"):
    if df.empty:
        return {
            'title': title,
            'trades': 0,
            'wins': 0,
            'losses': 0,
            'win_rate': 0.0,
            'net_r': 0.0,
            'net_usd': 0.0,
            'profit_factor': 0.0,
            'expectancy_r': 0.0,
            'max_dd_r': 0.0,
        }

    total_trades = len(df)
    wins = int((df['outcome'] == 'WIN').sum())
    losses = int((df['outcome'] == 'LOSS').sum())
    win_rate = (wins / total_trades) * 100 if total_trades > 0 else 0.0

    net_r = float(df['pnl_r'].sum())
    win_r = float(df[df['pnl_r'] > 0]['pnl_r'].sum())
    loss_r = abs(float(df[df['pnl_r'] < 0]['pnl_r'].sum()))
    profit_factor = (win_r / loss_r) if loss_r > 0 else float('inf')
    expectancy = float(df['pnl_r'].mean())

    df_sorted = df.sort_values('date').copy()
    df_sorted['cum_r'] = df_sorted['pnl_r'].cumsum()
    df_sorted['peak_r'] = df_sorted['cum_r'].cummax()
    df_sorted['dd_r'] = df_sorted['peak_r'] - df_sorted['cum_r']
    max_dd_r = float(df_sorted['dd_r'].max())

    return {
        'title': title,
        'trades': total_trades,
        'wins': wins,
        'losses': losses,
        'win_rate': round(win_rate, 2),
        'net_r': round(net_r, 2),
        'net_usd': round(net_r * 100.0, 2),
        'profit_factor': round(profit_factor, 2),
        'expectancy_r': round(expectancy, 3),
        'max_dd_r': round(max_dd_r, 2),
    }


def run_restricted_backtest(
    start_date=datetime.date(2021, 8, 1),
    end_date=datetime.date(2026, 8, 24),
    instruments=None,
):
    if instruments is None:
        instruments = ["XAUUSD", "US100", "EURUSD", "GBPUSD", "AUDUSD"]

    db = SessionLocal()
    print("=" * 88)
    print("PRIMEEDGE 5-YEAR RESTRICTED BACKTEST (ADDITION BY SUBTRACTION)")
    print(f"Period: {start_date} to {end_date} | Instruments: {', '.join(instruments)}")
    print("Restrictions: Chop Shield + Score >= 75.0 + ContProb >= 0.60 + 1 Trade/Day/Instrument")
    print("Note: Daily-bar simulation assumes entries occur within London/NY session (07-20 UTC).")
    print("=" * 88)

    trading_dates = (
        db.query(PriceCache.date)
        .filter(PriceCache.date >= start_date, PriceCache.date <= end_date)
        .distinct()
        .order_by(PriceCache.date.asc())
        .all()
    )
    date_list = [d[0] for d in trading_dates]
    day_count = len(date_list)
    print(f"Total Trading Days in Cohort: {day_count}")

    all_records = []
    start_bench = time.time()

    for i, cur_date in enumerate(date_list):
        if (i + 1) % 100 == 0 or i == 0 or (i + 1) == day_count:
            pct = (i + 1) / day_count * 100
            elapsed = time.time() - start_bench
            eta = (elapsed / (i + 1)) * (day_count - i - 1)
            print(f"[{i+1}/{day_count}] ({pct:5.1f}%) {cur_date} | Elapsed: {elapsed:6.1f}s | ETA: {eta:6.1f}s", flush=True)

        for inst in instruments:
            pip_mult = get_pip_multiplier(inst)
            pip_unit = 1.0 / pip_mult if pip_mult > 0 else 0.0001

            future_bars = (
                db.query(PriceCache)
                .filter(PriceCache.instrument == inst, PriceCache.date > cur_date)
                .order_by(PriceCache.date.asc())
                .limit(10)
                .all()
            )
            if not future_bars:
                continue

            real_trend = DecisionIntelligenceEngine.get_current_trend(db, inst, as_of_date=cur_date)

            profile_long = DecisionIntelligenceEngine.generate_daily_profile_v2(
                db, inst, cur_date, trend="BULLISH", as_of_date=cur_date
            )
            profile_short = DecisionIntelligenceEngine.generate_daily_profile_v2(
                db, inst, cur_date, trend="BEARISH", as_of_date=cur_date
            )

            candidates = []
            if profile_long and profile_long.get("status_state") not in ["NO EDGE", "NO SETUP", "INVALID"]:
                candidates.append(profile_long)
            if profile_short and profile_short.get("status_state") not in ["NO EDGE", "NO SETUP", "INVALID"]:
                candidates.append(profile_short)

            if not candidates:
                continue

            candidates.sort(
                key=lambda p: (
                    0 if p.get("status_state") == "READY" else 1,
                    -float(p.get("confidence_score") or 0),
                    -float(p.get("continuation_probability") or 0),
                )
            )
            chosen = candidates[0]
            direction = chosen.get("direction", "LONG")
            is_long = direction == "LONG"
            status_state = chosen.get("status_state", "WAIT")
            score = float(chosen.get("confidence_score") or 0.0)
            cont_prob = float(chosen.get("continuation_probability") or 0.5)

            if cont_prob < 0.55:
                continue

            ref_price = chosen.get("setup_ref_price") or future_bars[0].open
            sl_fallback = 35.0 * pip_unit
            sl_price = (
                chosen.get("empirical_invalidation_price")
                or chosen.get("historical_adverse_boundary")
                or (ref_price - sl_fallback if is_long else ref_price + sl_fallback)
            )
            if (is_long and sl_price >= ref_price) or (not is_long and sl_price <= ref_price):
                sl_price = ref_price - sl_fallback if is_long else ref_price + sl_fallback

            mfe_p75 = chosen.get("empirical_target_pips") or chosen.get("mfe_distribution", {}).get("p75") or 35.0
            tp_price = chosen.get("empirical_target_price") or (
                ref_price + (mfe_p75 * pip_unit if is_long else -mfe_p75 * pip_unit)
            )

            risk_pips = max(1.0, abs(ref_price - sl_price) * pip_mult)
            reward_pips = max(1.0, abs(ref_price - tp_price) * pip_mult)
            rr_ratio = reward_pips / risk_pips

            outcome = "BREAKEVEN"
            pnl_r = 0.0
            for bar in future_bars:
                sl_breached = (is_long and bar.low <= sl_price) or (not is_long and bar.high >= sl_price)
                tp_breached = (is_long and bar.high >= tp_price) or (not is_long and bar.low <= tp_price)
                if sl_breached:
                    outcome = "LOSS"
                    pnl_r = -1.0
                    break
                if tp_breached:
                    outcome = "WIN"
                    pnl_r = round(rr_ratio, 2)
                    break

            if outcome == "BREAKEVEN":
                last_bar = future_bars[-1]
                close_diff = (last_bar.close - ref_price) if is_long else (ref_price - last_bar.close)
                pnl_r = round((close_diff * pip_mult) / risk_pips, 2)
                outcome = "WIN" if pnl_r > 0 else ("LOSS" if pnl_r < 0 else "BREAKEVEN")

            all_records.append(
                {
                    "date": cur_date,
                    "instrument": inst,
                    "direction": direction,
                    "real_trend": real_trend,
                    "status_state": status_state,
                    "score": score,
                    "cont_prob": cont_prob,
                    "pnl_r": pnl_r,
                    "outcome": outcome,
                }
            )

    db.close()
    df_base = pd.DataFrame(all_records)
    df_restricted = df_base[
        (df_base["real_trend"] != "RANGING")
        & (df_base["score"] >= 75.0)
        & (df_base["cont_prob"] >= 0.60)
    ]
    df_strict_ready = df_restricted[df_restricted["status_state"] == "READY"]

    print("\n" + "=" * 88)
    print("3-STRATEGY 5-YEAR COMPARISON (1-TRADE/DAY PER INSTRUMENT, GOLD SHORTS ALLOWED)")
    print("=" * 88)
    comp = pd.DataFrame(
        [
            analyze_portfolio(df_base, "A) Baseline (ContProb >= 0.55)"),
            analyze_portfolio(df_restricted, "B) Restricted (ChopShield + Score>=75 + Prob>=0.60)"),
            analyze_portfolio(df_strict_ready, "C) Live-Strict (B + READY State Only)"),
        ]
    )
    print(comp.to_string(index=False))

    for label, sub_df in [
        ("STRATEGY B (RESTRICTED: CHOP SHIELD + SCORE>=75 + PROB>=0.60)", df_restricted),
        ("STRATEGY C (LIVE-STRICT: STRATEGY B + READY ONLY)", df_strict_ready),
    ]:
        print("\n" + "=" * 88)
        print(f"{label} — BY INSTRUMENT")
        print("=" * 88)
        if sub_df.empty:
            print("No qualifying trades.")
            continue
        for inst, grp in sub_df.groupby("instrument"):
            p = analyze_portfolio(grp, inst)
            print(
                f"[{inst:7s}] Trades: {p['trades']:4d} | WR: {p['win_rate']:5.1f}% | "
                f"Net R: {p['net_r']:+8.2f}R | PF: {p['profit_factor']:5.2f} | MaxDD: {p['max_dd_r']:5.2f}R"
            )
        gold_df = sub_df[sub_df["instrument"] == "XAUUSD"]
        if not gold_df.empty:
            pl = analyze_portfolio(gold_df[gold_df["direction"] == "LONG"], "Gold LONG")
            ps = analyze_portfolio(gold_df[gold_df["direction"] == "SHORT"], "Gold SHORT")
            print(f"  -> Gold LONG:  Trades={pl['trades']:3d} | WR={pl['win_rate']:5.1f}% | Net R={pl['net_r']:+7.2f}R | PF={pl['profit_factor']:4.2f}")
            print(f"  -> Gold SHORT: Trades={ps['trades']:3d} | WR={ps['win_rate']:5.1f}% | Net R={ps['net_r']:+7.2f}R | PF={ps['profit_factor']:4.2f}")


if __name__ == "__main__":
    run_restricted_backtest()
