# Vercel Deployment

## Hosting model
Vercel hosts the generated static site as the project `azeem-portfolio`. The site was moved from GitHub Pages on 2026-12-28 (ADR-007). Astro still uses `output: 'static'`; there are no server routes or functions yet.

## How a deploy works
1. A push to `main` starts a production deploy. Other branches get their own preview URL.
2. Vercel runs the `buildCommand` in `vercel.json`: tests, type check, then the Astro build. If any step fails, the live site stays on the previous version.
3. `.github/workflows/ci.yml` runs the same checks on GitHub for `main` and pull requests. It does not deploy.

To undo a bad deploy, promote an earlier one in the Vercel dashboard or run `vercel rollback`.

## Domain
DNS is managed at Namecheap.

| Host | Type | Value |
|---|---|---|
| `@` | A | `216.198.79.1` and `64.29.17.1` |
| `www` | CNAME | `5a1e2a7a2ddf2075.vercel-dns-017.com` |

`www` redirects to `azeemahmad.me`. `site` in `astro.config.mjs` holds the public URL and `base` is `/`. The MX and TXT records are for email and site verification: do not change them for hosting.

## Secrets
Store keys as environment variables in Vercel, and locally in `.env` (ignored by Git). Never give a secret a `PUBLIC_` prefix: Astro puts those in the browser bundle. The static site needs no secrets.
