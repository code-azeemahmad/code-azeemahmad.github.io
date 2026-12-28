"""Per-visitor request limit, held in memory.

Each server instance counts on its own, so this is a second line of defence.
The Vercel Firewall rule on /api/chat is the shared limit.
"""

import time
from collections import deque

MAX_TRACKED_VISITORS = 5_000


class RateLimiter:
    def __init__(self, max_requests: int, window_seconds: float) -> None:
        self._max_requests = max_requests
        self._window = window_seconds
        self._requests: dict[str, deque[float]] = {}

    def allow(self, visitor: str, now: float | None = None) -> bool:
        now = time.monotonic() if now is None else now
        if len(self._requests) >= MAX_TRACKED_VISITORS:
            self._forget_idle_visitors(now)

        times = self._requests.setdefault(visitor, deque())
        while times and now - times[0] >= self._window:
            times.popleft()
        if len(times) >= self._max_requests:
            return False
        times.append(now)
        return True

    def _forget_idle_visitors(self, now: float) -> None:
        self._requests = {
            visitor: times
            for visitor, times in self._requests.items()
            if times and now - times[-1] < self._window
        }
