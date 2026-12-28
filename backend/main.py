"""Chat API for the portfolio site."""

import json
import logging
from collections.abc import AsyncIterator
from typing import Annotated, Literal
from urllib.parse import urlsplit

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ConfigDict, Field, StringConstraints

from backend import config
from backend.gemini import stream_answer
from backend.rate_limit import RateLimiter

logger = logging.getLogger("portfolio.chat")

app = FastAPI(title="Portfolio chat", docs_url=None, redoc_url=None, openapi_url=None)
limiter = RateLimiter(config.RATE_LIMIT_REQUESTS, config.RATE_LIMIT_WINDOW_SECONDS)

Message = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1, max_length=config.MAX_MESSAGE_CHARS),
]


class HistoryMessage(BaseModel):
    model_config = ConfigDict(extra="forbid")

    role: Literal["user", "assistant"]
    content: str = Field(max_length=config.MAX_HISTORY_CHARS)


class ChatRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    message: Message
    history: list[HistoryMessage] = Field(default=[], max_length=config.MAX_HISTORY_MESSAGES)


def _is_same_site(request: Request) -> bool:
    origin = request.headers.get("origin")
    return bool(origin) and urlsplit(origin).netloc == request.headers.get("host")


def _visitor_id(request: Request) -> str:
    # Vercel sets x-real-ip itself, so visitors cannot forge it there
    return request.headers.get("x-real-ip") or (request.client.host if request.client else "unknown")


def _event(data: dict[str, object]) -> str:
    return f"data: {json.dumps(data, ensure_ascii=False)}\n\n"


async def _events(first: str, rest: AsyncIterator[str]) -> AsyncIterator[str]:
    yield _event({"text": first})
    try:
        async for text in rest:
            yield _event({"text": text})
    except Exception as error:
        logger.error("Answer interrupted: %s", type(error).__name__)
        yield _event({"error": True})
        return
    yield _event({"done": True})


@app.post("/api/chat")
async def chat(body: ChatRequest, request: Request) -> StreamingResponse:
    if not _is_same_site(request):
        raise HTTPException(status_code=403, detail="Not allowed")
    if not limiter.allow(_visitor_id(request)):
        raise HTTPException(
            status_code=429,
            detail="Too many questions. Please wait a minute.",
            headers={"Retry-After": str(config.RATE_LIMIT_WINDOW_SECONDS)},
        )

    answer = aiter(stream_answer(body.message, body.history))
    try:
        # Wait for the first words, so a failure can still return an error status
        first = await anext(answer)
    except Exception as error:
        # Only the type is logged: messages can hold keys or visitors' questions
        logger.error("Answer failed: %s", type(error).__name__)
        raise HTTPException(status_code=503, detail="The assistant is unavailable") from None

    return StreamingResponse(
        _events(first, answer),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"},
    )
