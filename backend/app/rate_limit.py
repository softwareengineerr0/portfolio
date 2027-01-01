"""Stops one visitor from sending too many messages."""

import time
from collections import defaultdict, deque

HOUR = 60 * 60


class RateLimiter:
    """Counts messages in memory, so the count starts again when the server restarts."""

    def __init__(self) -> None:
        self._times: dict[str, deque[float]] = defaultdict(deque)

    def allow(self, visitor: str, limit: int) -> bool:
        now = time.monotonic()
        self._forget_old(now)
        times = self._times[visitor]

        if len(times) >= limit:
            return False

        times.append(now)
        return True

    def reset(self) -> None:
        self._times.clear()

    def _forget_old(self, now: float) -> None:
        for visitor in list(self._times):
            times = self._times[visitor]
            while times and now - times[0] > HOUR:
                times.popleft()
            if not times:
                del self._times[visitor]
