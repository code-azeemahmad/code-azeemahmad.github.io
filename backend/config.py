"""Settings and limits for the chat backend."""

import os
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "src" / "data"

# Tried in order; the next one is used if a model fails before its first words
MODELS = (os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite"), "gemini-3.1-flash-lite")
MAX_OUTPUT_TOKENS = 1024
TEMPERATURE = 0.3
PROVIDER_TIMEOUT_MS = 20_000

MAX_MESSAGE_CHARS = 1_000
MAX_HISTORY_MESSAGES = 6
MAX_HISTORY_CHARS = 2_000

RATE_LIMIT_REQUESTS = 10
RATE_LIMIT_WINDOW_SECONDS = 60
