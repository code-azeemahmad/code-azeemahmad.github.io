---
paths:
  - "backend/**"
  - "api/**"
  - "requirements*.txt"
  - "vercel.json"
---

# Chat backend

- `api/chat.py` is only the Vercel entry point. Code goes in `backend/`, settings and limits in `backend/config.py`.
- The backend builds its own prompt. Never accept context, instructions or a model name from the browser: that would turn Azeem's key into a free general AI.
- Keep the same-site check, the size limits and the per-visitor limit. The shared limit is a Vercel Firewall rule on `/api/chat`; changing it needs Azeem's approval.
- Log error types only, never questions, answers, keys or full error messages.
- Failures before the first words return an error status. Later failures send `{"error": true}`. The browser treats a stream without `{"done": true}` as failed.
- `MAX_HISTORY_*` limits also exist in `src/lib/ai/portfolioApi.ts`. Change both together.
- Tests must not call Gemini. Replace `stream_answer` or `_stream_from` instead.
- Pin versions in `requirements.txt`. Keep test tools in `requirements-dev.txt`.
