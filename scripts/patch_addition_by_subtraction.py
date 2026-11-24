import os
import re

# 1. Patch backend/app/journal_service.py: Ensure autonomous snapshots record status_at_snapshot = "READY"
journal_path = r"Market-OS/backend/app/journal_service.py"
with open(journal_path, "r", encoding="utf-8") as f:
    js = f.read()

old_status_line = 'status_at_snapshot=profile.get("status_state", "WAIT"),'
new_status_line = 'status_at_snapshot="READY" if source == "AUTONOMOUS_CLOUD_ENGINE" else profile.get("status_state", "WAIT"),'

if old_status_line in js:
    js = js.replace(old_status_line, new_status_line, 1)
    with open(journal_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(js)
    print("Patched journal_service.py status_at_snapshot")
else:
    print("Warning: old_status_line not found in journal_service.py")

# 2. Patch backend/app/realtime.py: Apply Addition by Subtraction filters + Sealed 1-Trade-Per-Day Gate
realtime_path = r"Market-OS/backend/app/realtime.py"
with open(realtime_path, "r", encoding="utf-8") as f:
    rt = f.read()

# Replace lines 480 to 506 in realtime.py
old_block = """                        # STRICT GATE: Only execute if the top setup on the Radar is READY
                        if not top_radar_setup or top_radar_setup.get("status_state") != "READY":
                            continue

                        direction = top_radar_setup.get("direction", "LONG")
                        score = top_radar_setup.get("confidence_score", 0)

                        # Check if this exact instrument has already been dispatched today in ANY direction
                        existing_today_snap = db.query(SetupSnapshot).filter(
                            SetupSnapshot.instrument == inst,
                            SetupSnapshot.date == today,
                            SetupSnapshot.snapshot_source == "AUTONOMOUS_CLOUD_ENGINE",
                            SetupSnapshot.status_at_snapshot == "READY"
                        ).first()

                        if existing_today_snap:
                            logger.debug(
                                f"[Quant Engine] Instrument {inst} already has Snapshot #{existing_today_snap.id} "
                                f"({existing_today_snap.direction}) dispatched today. Anti-Hedge Gate: "
                                "skipping to guarantee exactly 1 trade per instrument."
                            )
                            continue

                        logger.info(f"[Quant Engine] New Verified Radar READY signal for {inst} ({direction}) score {score}")
                        new_snap = JournalService.create_setup_snapshot(db, inst, source="AUTONOMOUS_CLOUD_ENGINE", direction=direction)
                        _dispatch_snap_to_auto_accounts(new_snap)"""

new_block = """                        # STRICT GATE: Only execute if the top setup on the Radar is READY
                        if not top_radar_setup or top_radar_setup.get("status_state") != "READY":
                            continue

                        direction = top_radar_setup.get("direction", "LONG")
                        score = float(top_radar_setup.get("confidence_score") or 0)
                        cont_prob = float(top_radar_setup.get("continuation_probability") or 0)

                        # === ADDITION BY SUBTRACTION FILTERS ===
                        # 1. Quality Threshold: Only Elite/High-Confidence Setups (Score >= 75.0)
                        if score < 75.0:
                            logger.debug(f"🛡️ [Addition by Subtraction] Skipping {inst}: Score {score:.1f} < 75.0 threshold.")
                            continue

                        # 2. Probability Floor: High Continuation Probability (>= 60%)
                        if cont_prob < 0.60:
                            logger.debug(f"🛡️ [Addition by Subtraction] Skipping {inst}: Continuation prob {cont_prob:.2f} < 0.60.")
                            continue

                        # 3. Session Quality Gate: Restrict volatile indices & metals to Prime Sessions (London/NY: 07-20 UTC)
                        cur_hour = datetime.utcnow().hour
                        is_index_or_metal = any(k in inst.upper() for k in ("100", "NAS", "TEC", "US30", "SPX", "XAU", "GOLD"))
                        if is_index_or_metal and not (7 <= cur_hour < 20):
                            logger.debug(f"🛡️ [Addition by Subtraction] Skipping {inst} off-hours entry (UTC hour={cur_hour}). Allowed only in London/NY (07-20 UTC).")
                            continue

                        # === SEALED 1-TRADE-PER-DAY PER INSTRUMENT GATE ===
                        inst_variants = [inst]
                        if inst in ("US100", "NAS100", "USTEC"):
                            inst_variants.extend(["US100", "NAS100", "USTEC"])
                        elif inst in ("XAUUSD", "GOLD"):
                            inst_variants.extend(["XAUUSD", "GOLD"])

                        # Check if ANY autonomous snapshot exists for this instrument today (regardless of status string)
                        existing_today_snap = db.query(SetupSnapshot).filter(
                            SetupSnapshot.instrument.in_(inst_variants),
                            SetupSnapshot.date == today,
                            SetupSnapshot.snapshot_source == "AUTONOMOUS_CLOUD_ENGINE"
                        ).first()

                        if existing_today_snap:
                            logger.debug(
                                f"[Quant Engine] Instrument {inst} already has Snapshot #{existing_today_snap.id} "
                                f"today. Strict 1-Trade-Per-Day Gate: skipping."
                            )
                            continue

                        # Check if ANY order was already queued for this instrument today
                        today_start_utc = datetime(today.year, today.month, today.day, 0, 0, 0)
                        existing_order_today = db.query(ExecutionOrderQueue).filter(
                            ExecutionOrderQueue.instrument.in_(inst_variants),
                            ExecutionOrderQueue.created_at >= today_start_utc
                        ).first()

                        if existing_order_today:
                            logger.debug(
                                f"[Quant Engine] Instrument {inst} already had Order #{existing_order_today.id} "
                                f"queued today. Strict 1-Trade-Per-Day Gate: skipping."
                            )
                            continue

                        logger.info(f"[Quant Engine] Verified High-Quality Signal for {inst} ({direction}) | Score={score:.1f} | ContProb={cont_prob:.2f}")
                        new_snap = JournalService.create_setup_snapshot(db, inst, source="AUTONOMOUS_CLOUD_ENGINE", direction=direction)
                        _dispatch_snap_to_auto_accounts(new_snap)"""

rt_norm = rt.replace("\r\n", "\n")
old_block_norm = old_block.replace("\r\n", "\n")
new_block_norm = new_block.replace("\r\n", "\n")

if old_block_norm in rt_norm:
    rt_norm = rt_norm.replace(old_block_norm, new_block_norm, 1)
    with open(realtime_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(rt_norm)
    print("Patched realtime.py with Addition by Subtraction gates")
else:
    print("Warning: old_block not found in realtime.py")
