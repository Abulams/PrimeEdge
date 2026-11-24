import sqlite3
import pandas as pd
import numpy as np

def run_backtest():
    conn = sqlite3.connect(r"Market-OS\backend\market_os.db")
    
    # Query joined replay trades and snapshots
    query = """
    SELECT 
        rtr.id AS trade_id,
        rtr.replay_snapshot_id,
        rss.batch_id,
        rss.instrument,
        rss.date,
        rss.direction,
        rss.trend,
        rss.confidence_score,
        rss.continuation_prob,
        rss.historical_n,
        rss.session,
        rss.dxy_regime,
        rss.risk_sentiment,
        rtr.pnl_r,
        rtr.pnl_pips,
        rtr.outcome,
        rtr.exit_reason
    FROM replay_trade_records rtr
    JOIN replay_setup_snapshots rss ON rtr.replay_snapshot_id = rss.id
    WHERE rtr.pnl_r IS NOT NULL
    """
    
    df = pd.read_sql_query(query, conn)
    print(f"Total historical replay trades loaded: {len(df)}")
    
    if len(df) == 0:
        print("No replay trades found.")
        return

    # Helper function to compute performance metrics
    def compute_metrics(subset, name=""):
        if len(subset) == 0:
            return {
                "System": name, "Trades": 0, "Win Rate": 0, "Net PnL (R)": 0,
                "Profit Factor": 0, "Expectancy (R)": 0, "Max Drawdown (R)": 0, "Win/Loss Ratio": 0
            }
        
        n_trades = len(subset)
        wins = subset[subset["pnl_r"] > 0]
        losses = subset[subset["pnl_r"] < 0]
        be = subset[subset["pnl_r"] == 0]
        
        n_wins = len(wins)
        n_losses = len(losses)
        wr = (n_wins / n_trades) * 100 if n_trades > 0 else 0
        
        gross_win_r = wins["pnl_r"].sum()
        gross_loss_r = abs(losses["pnl_r"].sum())
        net_r = subset["pnl_r"].sum()
        
        pf = (gross_win_r / gross_loss_r) if gross_loss_r > 0 else (99.0 if gross_win_r > 0 else 0.0)
        expectancy = net_r / n_trades if n_trades > 0 else 0.0
        
        # Max Drawdown (cumulative R)
        cum_r = subset["pnl_r"].cumsum()
        running_max = np.maximum.accumulate(cum_r)
        drawdown = running_max - cum_r
        max_dd = drawdown.max() if len(drawdown) > 0 else 0.0
        
        avg_win = wins["pnl_r"].mean() if n_wins > 0 else 0.0
        avg_loss = abs(losses["pnl_r"].mean()) if n_losses > 0 else 1.0
        wl_ratio = (avg_win / avg_loss) if avg_loss > 0 else 0.0
        
        return {
            "System": name,
            "Trades": n_trades,
            "Win Rate": f"{wr:.1f}%",
            "Net PnL (R)": f"{net_r:+.2f}R",
            "Profit Factor": f"{pf:.2f}",
            "Expectancy (R)": f"{expectancy:+.3f}R",
            "Max Drawdown (R)": f"{max_dd:.2f}R",
            "Win/Loss Ratio": f"{wl_ratio:.2f}x",
            "_net_r": net_r,
            "_max_dd": max_dd,
            "_expectancy": expectancy
        }

    # 1. Baseline: All Setups (Raw Engine Output)
    m_baseline = compute_metrics(df, "1. Baseline (All Setups / Raw)")

    # 2. Filter: High Confidence Only (Score >= 75)
    df_conf75 = df[df["confidence_score"] >= 75]
    m_conf75 = compute_metrics(df_conf75, "2. High Confidence (Score >= 75)")

    # 3. Filter: Very High Confidence (Score >= 80)
    df_conf80 = df[df["confidence_score"] >= 80]
    m_conf80 = compute_metrics(df_conf80, "3. Elite Confidence (Score >= 80)")

    # 4. Filter: High Continuation Probability (Continuation Prob >= 60%)
    df_prob60 = df[df["continuation_prob"] >= 0.60]
    m_prob60 = compute_metrics(df_prob60, "4. High Continuation Prob (>= 60%)")

    # 5. Filter: Prime Sessions Only (London & New York Overlap, No Asian drift)
    df_sessions = df[df["session"].isin(["LONDON", "NEW_YORK"])]
    m_sessions = compute_metrics(df_sessions, "5. Prime Sessions (London/NY Only)")

    # 6. Filter: Strict 1 Trade Per Instrument Per Day
    df_1per_day = df.drop_duplicates(subset=["instrument", "date"], keep="first")
    m_1per_day = compute_metrics(df_1per_day, "6. Max 1 Trade / Instrument / Day")

    # 7. ADDITION BY SUBTRACTION ENSEMBLE (High Quality Setups Only):
    # - Score >= 75
    # - Continuation Prob >= 60%
    # - Prime Sessions (London / NY)
    # - Strict 1 Trade Per Instrument Per Day
    df_abs = df[
        (df["confidence_score"] >= 75) &
        (df["continuation_prob"] >= 0.60) &
        (df["session"].isin(["LONDON", "NEW_YORK"]))
    ].drop_duplicates(subset=["instrument", "date"], keep="first")
    m_abs = compute_metrics(df_abs, "7. Addition by Subtraction (Core)")

    # 8. ULTRA-QUALITY (The "Sniper" Model):
    # - Score >= 80
    # - Continuation Prob >= 60%
    # - Sample Size historical_n >= 25
    # - London / NY
    # - Strict 1 Trade Per Instrument Per Day
    df_sniper = df[
        (df["confidence_score"] >= 80) &
        (df["continuation_prob"] >= 0.60) &
        (df["historical_n"] >= 25) &
        (df["session"].isin(["LONDON", "NEW_YORK"]))
    ].drop_duplicates(subset=["instrument", "date"], keep="first")
    m_sniper = compute_metrics(df_sniper, "8. Elite Sniper (Score >= 80 + n >= 25)")

    results = [m_baseline, m_conf75, m_conf80, m_prob60, m_sessions, m_1per_day, m_abs, m_sniper]
    res_df = pd.DataFrame(results)[[
        "System", "Trades", "Win Rate", "Net PnL (R)", "Profit Factor", "Expectancy (R)", "Max Drawdown (R)", "Win/Loss Ratio"
    ]]
    
    print("\n" + "=" * 90)
    print("BACKTEST RESULTS: ADDITION BY SUBTRACTION (N = 2,801 Trades)")
    print("=" * 90)
    print(res_df.to_string(index=False))

    # Instrument breakdown under Addition by Subtraction
    print("\n" + "=" * 90)
    print("BREAKDOWN BY INSTRUMENT UNDER 'ADDITION BY SUBTRACTION':")
    print("=" * 90)
    inst_summary = []
    for inst, g in df_abs.groupby("instrument"):
        m = compute_metrics(g, inst)
        inst_summary.append(m)
    inst_df = pd.DataFrame(inst_summary)[[
        "System", "Trades", "Win Rate", "Net PnL (R)", "Profit Factor", "Expectancy (R)", "Max Drawdown (R)"
    ]]
    print(inst_df.to_string(index=False))

if __name__ == "__main__":
    run_backtest()
