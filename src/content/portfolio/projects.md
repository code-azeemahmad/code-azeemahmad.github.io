# Projects

## ClientFlow SaaS
- Problem: Every quarter, small accounting firms lose hours chasing clients for the same missing bank statements and receipts, through emails, spreadsheets and portals whose passwords nobody remembers.
- Summary: ClientFlow does the chasing for them. The firm sends a checklist, clients upload from their phone without an account, AI checks that each file is the right document for the right period, and reminders list only what is still missing.
- My Role: Designer and Developer.
- Solution: A multi-tenant app where PostgreSQL row-level security keeps each firm's data apart. Files upload straight to private storage and can only be downloaded after a clean malware scan. Celery runs the reminders, with their schedule kept in Postgres so a queue failure cannot lose it.
- Technologies: Next.js, React, TypeScript, FastAPI, PostgreSQL, Celery, Valkey, ClamAV, Gemini API, Docker.
- Outcomes: AI check identified the document type correctly for 93 of 93 files, in an evaluation on 101 synthetic documents; Caught 35 of 36 mismatched files in the same evaluation; In active development; not deployed yet.
- Repository: https://github.com/code-azeemahmad/clientflow

## Semantic Cache & Guardrail Proxy
- Problem: Ask a language model the same question in different words and it does all the slow work again. Meanwhile, nothing stops personal data or a prompt injection from reaching it.
- Summary: This gateway sits between an app and its local LLM and fixes both. It recognises repeated questions by meaning and answers them from cache, screens every request, and switches to a backup model when the main one fails. Apps using the OpenAI SDK change only the base URL and API key.
- My Role: Designer and Developer.
- Solution: A FastAPI proxy with two cache layers: Redis for exact matches and Qdrant for similar meanings, with a mismatch guard that rejects questions that look alike but need different answers. It also handles API keys, rate limits, token budgets, personal data detection, a circuit breaker and load shedding.
- Technologies: Python, FastAPI, Redis, Qdrant, PostgreSQL, Ollama, Presidio, Prometheus, Grafana, Docker.
- Outcomes: Semantic cache hits were 19x faster than calling the model (288 ms against 5,465 ms at p95, on a laptop CPU); Only 2 of 180 deliberately tricky near-miss questions got a wrong cached answer; The mismatch guard blocked 87 of the 89 wrong answers that similarity alone would have served.
- Repository: https://github.com/code-azeemahmad/Semantic-Cache-Guardrail-Proxy

## WebhookGuard
- Problem: A customer pays, Stripe sends the webhook, and your server happens to be down for a minute. Now an order may be missing, and there is little to show what went wrong.
- Summary: WebhookGuard stands between webhook senders and your app so that events survive the outage. It saves each webhook before acknowledging it, retries failed deliveries, records every attempt, and lets you replay an event from a dashboard.
- My Role: Designer and Developer.
- Solution: Each event and its delivery job are committed to PostgreSQL in one transaction (the outbox pattern), so a Redis or worker failure does not lose an acknowledged webhook. Celery workers deliver with exponential backoff and random delays, and destinations are checked to block server-side request forgery.
- Technologies: Python, FastAPI, PostgreSQL, Redis, Celery, Next.js, TypeScript, Docker, Prometheus, Grafana.
- Outcomes: Working end to end: capture, queue, delivery, retries and replay; Dashboard for endpoints, events, replays, API keys and analytics; In active development; security hardening in progress.
- Repository: https://github.com/code-azeemahmad/webhookguard

## Dvalin OS (WebOS)
- Problem: The best way to learn how an operating system works is to experiment on one, but that usually means installing a virtual machine or risking your own computer.
- Summary: Dvalin OS boots real Linux inside a browser tab, with nothing to install. The terminal is not a simulation: every command runs on an actual Linux kernel, inside a retro desktop with 20 guided experiments on processes, memory, files and more.
- My Role: Designer and Developer.
- Solution: The v86 emulator runs a 32-bit x86 PC in WebAssembly and boots Tiny Core Linux on it. A React desktop connects its terminal to the guest's serial port, and memory snapshots saved in the browser let visitors pick up where they left off.
- Technologies: TypeScript, React, WebAssembly, v86, Linux, xterm.js, Vite, Tailwind CSS, IndexedDB.
- Outcomes: Live at dvalin.azeemahmad.me; Runs Linux kernel 6.18 in the browser; 20 guided operating system experiments with quizzes.
- Repository: https://github.com/code-azeemahmad/dvalin
- Live Demo: https://dvalin.azeemahmad.me

## Conversational AI Portfolio
- Summary: A ChatGPT-inspired interactive portfolio featuring client-side retrieval and optional BYOK live LLM capabilities.
- Problem: Traditional portfolios are static and passive, making it tedious for recruiters and clients to find specific information quickly.
- My Role: Lead Architect and Developer.
- Solution: Built a static-first web app with Astro, React islands, and a browser-side retrieval pipeline that allows conversational exploration of skills, background, and projects.
- Technologies: Astro, React, TypeScript, Tailwind CSS, Client-side RAG.
- Outcomes: Sub-second initial load, 100% static output for GitHub Pages, zero-backend cost, interactive without requiring an API key.
- Repository: https://github.com/code-azeemahmad/code-azeemahmad.github.io
- Live Demo: https://azeemahmad.me
