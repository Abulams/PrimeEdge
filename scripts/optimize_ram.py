import re

# 1. Patch realtime.py: add gc.collect() in _poll_loop
realtime_path = r"Market-OS/backend/app/realtime.py"
with open(realtime_path, "r", encoding="utf-8") as f:
    rt = f.read()

old_poll = """    async def _poll_loop(self, interval_seconds: int):
        while self.is_running:
            try:
                await self.refresh_data()
                await self._recompute_dashboard_caches()
            except Exception as e:
                logger.error(f"Error in realtime poll: {e}")
            await asyncio.sleep(interval_seconds)"""

new_poll = """    async def _poll_loop(self, interval_seconds: int):
        import gc
        while self.is_running:
            try:
                await self.refresh_data()
                await self._recompute_dashboard_caches()
                gc.collect()
            except Exception as e:
                logger.error(f"Error in realtime poll: {e}")
            await asyncio.sleep(interval_seconds)"""

rt_norm = rt.replace("\r\n", "\n")
old_poll_norm = old_poll.replace("\r\n", "\n")
new_poll_norm = new_poll.replace("\r\n", "\n")
if old_poll_norm in rt_norm:
    rt_norm = rt_norm.replace(old_poll_norm, new_poll_norm, 1)
    with open(realtime_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(rt_norm)
    print("Patched realtime.py with gc.collect()")
else:
    print("Warning: old_poll not found in realtime.py")

# 2. Patch main.py: set interval_seconds to 45 instead of 15
main_path = r"Market-OS/backend/app/main.py"
with open(main_path, "r", encoding="utf-8") as f:
    main_content = f.read()

main_norm = main_content.replace("\r\n", "\n")
target_interval = "await realtime_service.start(interval_seconds=15)"
replacement_interval = "await realtime_service.start(interval_seconds=45)"

if target_interval in main_norm:
    main_norm = main_norm.replace(target_interval, replacement_interval, 1)
    with open(main_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(main_norm)
    print("Patched main.py with interval_seconds=45")
else:
    print("Warning: target_interval not found in main.py")
