"""Streams answers from Gemini."""

import logging
import os
from collections.abc import AsyncIterator, Sequence
from typing import Protocol

from google import genai
from google.genai import types

from backend import config
from backend.knowledge import build_system_prompt


logger = logging.getLogger("portfolio.chat")


class HistoryItem(Protocol):
    role: str
    content: str


def _to_contents(message: str, history: Sequence[HistoryItem]) -> list[types.Content]:
    turns = [("user" if h.role == "user" else "model", h.content) for h in history if h.content.strip()]
    # Gemini expects a conversation to open with the user
    while turns and turns[0][0] == "model":
        turns = turns[1:]
    return [
        types.Content(role=role, parts=[types.Part.from_text(text=text)])
        for role, text in [*turns, ("user", message)]
    ]


async def _stream_from(
    model: str, message: str, history: Sequence[HistoryItem]
) -> AsyncIterator[str]:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not set")

    client = genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(timeout=config.PROVIDER_TIMEOUT_MS),
    )
    stream = await client.aio.models.generate_content_stream(
        model=model,
        contents=_to_contents(message, history),
        config=types.GenerateContentConfig(
            system_instruction=build_system_prompt(),
            temperature=config.TEMPERATURE,
            max_output_tokens=config.MAX_OUTPUT_TOKENS,
        ),
    )
    async for chunk in stream:
        if chunk.text:
            yield chunk.text


async def stream_answer(message: str, history: Sequence[HistoryItem]) -> AsyncIterator[str]:
    for model in config.MODELS:
        started = False
        try:
            async for text in _stream_from(model, message, history):
                started = True
                yield text
            if started:
                return
        except Exception as error:
            # Once words are on screen, another model cannot continue the sentence
            if started:
                raise
            logger.warning("%s failed: %s", model, type(error).__name__)
    raise RuntimeError("No model could answer")
