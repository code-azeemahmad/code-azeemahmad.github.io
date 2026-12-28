import asyncio

import pytest

from backend import config, gemini


def collect(monkeypatch, replies):
    """Runs stream_answer with scripted models. An exception in a reply is raised at that point."""
    monkeypatch.setattr(config, "MODELS", tuple(replies))

    async def scripted(model, message, history):
        for item in replies[model]:
            if isinstance(item, Exception):
                raise item
            yield item

    monkeypatch.setattr(gemini, "_stream_from", scripted)
    received = []

    async def run():
        async for text in gemini.stream_answer("Hi", []):
            received.append(text)

    try:
        asyncio.run(run())
        return received, None
    except Exception as error:
        return received, error


def test_uses_only_the_first_model_when_it_works(monkeypatch):
    assert collect(monkeypatch, {"a": ["one", "two"], "b": ["no"]}) == (["one", "two"], None)


@pytest.mark.parametrize("first", [[ValueError()], []])
def test_tries_the_next_model_if_the_first_says_nothing(monkeypatch, first):
    assert collect(monkeypatch, {"a": first, "b": ["yes"]}) == (["yes"], None)


def test_does_not_switch_models_mid_answer(monkeypatch):
    received, error = collect(monkeypatch, {"a": ["part", ValueError()], "b": ["no"]})
    assert received == ["part"] and isinstance(error, ValueError)


def test_fails_when_every_model_fails(monkeypatch):
    received, error = collect(monkeypatch, {"a": [ValueError()], "b": [ValueError()]})
    assert received == [] and isinstance(error, RuntimeError)
