# Azeem Ahmad's AI portfolio

Personal portfolio at https://azeemahmad.me that works like a chat app. Visitors, mostly recruiters, open ready-made topics or ask questions and get answers about Azeem's work.

- **Site:** Astro 7 (static output), one React 19 island, TypeScript strict, Tailwind CSS 4
- **Chat backend:** one FastAPI function at `/api/chat`, streaming from Google Gemini
- **Hosting:** Vercel, deployed from `main`

## Commands

```bash
npm run dev          # site on http://localhost:4321
npm test             # site tests
npm run build        # type check and production build
.venv/bin/python -m pytest backend                                  # backend tests
.venv/bin/python -m uvicorn backend.main:app --env-file .env        # chat backend on port 8000
```

- Create `.venv` once: `uv venv --python 3.12 .venv && uv pip install --python .venv -r requirements-dev.txt`.
- `astro dev` forwards `/api` to port 8000. Without the backend, the chat uses its built-in answers.
- In dev, the first page load can take 20 seconds or more to become interactive. Typing before then does nothing; it is not a bug.
- Before calling a change done, run the site tests, the build and, if `backend/` changed, the backend tests.

## How an answer is made

`src/lib/ai/chatOrchestrator.ts` decides:

1. If the visitor added their own API key in Settings, the browser calls that provider directly (`src/lib/ai/adapters/`).
2. Otherwise it asks `/api/chat` (`portfolioApi.ts`). The backend puts all facts from `src/data/*.json` in the prompt (`backend/knowledge.py`).
3. If that fails, it answers from local data (`src/lib/rag/`). This path must always work.

Ready-made topics are fixed text in `src/data/featured-chats/` and use no AI.

## Rules

- **Never invent facts about Azeem:** no made-up employers, dates, education, metrics or skills. If something is missing, ask.
- **Secrets:** `GEMINI_API_KEY` lives only in `.env` (ignored by Git) and in Vercel. Never print it, commit it or give it a `PUBLIC_` name. This repo is public.
- **Keep it small:** no database, login, Docker, vector store, LangChain or extra server routes unless Azeem asks. Explain any new dependency.
- **Design:** follow `DESIGN.md`. No emojis, sparkles or star icons in the interface. Do not change the interface as a side effect of other work.
- **Publishing:** pushing to `main` updates the live site. Commit or push only when Azeem asks.

## Where to look

| Topic | File |
|---|---|
| Architecture and past decisions | `docs/02-architecture/architecture.md`, `decisions.md` |
| Look and feel | `DESIGN.md`, `docs/03-experience/design.md` |
| Security and privacy | `docs/06-security/security.md` |
| Hosting, domain, rollback | `docs/08-deployment/vercel.md` |
| Status and history | `project-management/progress.md`, `changelog.md` |

Record architecture changes as a new ADR in `decisions.md`, and visitor-facing changes in `changelog.md`.
