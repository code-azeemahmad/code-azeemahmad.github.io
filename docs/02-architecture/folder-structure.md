# Application Folder Structure

```text
├── .claude/              # Claude Code rules, skills and settings
├── .github/workflows/    # Checks run on GitHub
├── api/chat.py           # Vercel entry point for the chat backend
├── backend/              # FastAPI chat backend and its tests
├── docs/
├── project-management/
├── public/
├── src/
│   ├── components/       # chat/ (workspace) and ui/ (shared controls)
│   ├── content/portfolio/  # Readable copy of the portfolio facts
│   ├── data/             # Portfolio facts and featured-chats/ topics
│   ├── hooks/
│   ├── layouts/
│   ├── lib/              # ai/, rag/ and storage/
│   ├── pages/
│   ├── styles/
│   └── types/
├── tests/                # Site tests
├── CLAUDE.md             # Instructions for Claude Code
├── DESIGN.md
├── astro.config.mjs
└── vercel.json
```

## Rules
- Keep Astro page/layout files separate from React chat components.
- Keep source portfolio content separate from UI configuration.
- Keep provider-specific code inside `src/lib/ai/`.
- Keep retrieval code inside `src/lib/rag/`.
- Keep browser persistence behind a storage module.
- Keep server code inside `backend/`. Do not add `database/` or `auth/` directories.
