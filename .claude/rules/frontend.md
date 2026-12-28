---
paths:
  - "src/**/*.{ts,tsx,astro,css}"
  - "tests/**"
---

# Site code

- Astro owns pages, layout and SEO. React owns the chat workspace, which stays one island (`ChatApplication`).
- Keep interface, AI providers, retrieval (`src/lib/rag/`) and storage (`src/lib/storage/`) in separate modules.
- Ready-made chats are read-only templates. Continuing one creates a separate conversation for the visitor.
- Treat visitor input, stored conversations and model output as untrusted. Do not enable raw HTML in Markdown.
- Conversations live in the visitor's `localStorage`. Never describe that as private, encrypted or tied to an account.
- Visitor API keys stay in memory only.
- Controls must work by keyboard, show focus, fit a 375px wide phone and respect reduced motion.
- Colours and fonts are tokens in `src/styles/global.css`. Check both dark (default) and light themes.
- Tests are plain `tsx` scripts. Import new ones in `tests/run-all-tests.ts`, or they will not run.
- Retrieval scores: lower is better. After changing the ranking, check broad questions ("What are his skills?") as well as named ones ("What does Webhook Guard do?").
