---
name: release
description: Publish the portfolio to azeemahmad.me and confirm the live site works. Use only when Azeem asks to commit, push, deploy or publish.
---

# Publish the portfolio

Pushing to `main` updates the live site, so do this only when Azeem has asked for it.

1. Run `npm test`, `npm run build` and `.venv/bin/python -m pytest backend`. Stop if anything fails.
2. Review `git status` and the diff. Make sure no key or `.env` file is included.
3. Commit with a conventional message (`feat:`, `fix:`, `style:`, `docs:`) and push to `main`.
4. Wait until Vercel's production deployment for that commit is `READY`: `vercel ls azeem-portfolio --environment production`.
5. Check the GitHub "Checks" run: `gh run list --branch main --limit 1`.
6. Check the live site:
   - https://azeemahmad.me/ returns 200 and shows the change.
   - The chat answers. The request needs the site's own origin:
     ```bash
     curl -s -X POST https://azeemahmad.me/api/chat -H "Origin: https://azeemahmad.me" \
       -H "Content-Type: application/json" -d '{"message":"What is WebhookGuard?"}'
     ```
     The reply must end with `{"done": true}`. A failure is easy to miss in the browser, because the chat falls back to built-in answers.
7. Report what is live and anything that did not work.

If the live site breaks, offer `vercel rollback` first, then fix the cause.
