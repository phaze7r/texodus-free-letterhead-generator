# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Texodus free letterhead generator: a Next.js 15 App Router site using Tailwind, shadcn/ui and Supabase.

## Commands

Node 22.

- `npm install`
- `npm run dev` serves http://localhost:9002
- `npm run build` writes the static site to `out/`
- `npm run preview` serves `out/` with Wrangler (build first)
- `npm test` checks template filling
- `npm run typecheck`

There is no linter. `next.config.ts` ignores type and lint errors during builds, so a passing build does not mean the types are correct; run `typecheck`.

Dev and build both need `.env.local` (see `.env.example`) pointing at a Supabase project with the migration applied, because pages and `scripts/write-redirects.mjs` read the database.

## Architecture

**Static export, no server.** `output: 'export'` rules out server actions, middleware and request-time route handlers (route handlers need `force-static`). All server-side logic lives in Postgres, in `supabase/migrations/`.

**Two times data is read.** `src/lib/content.ts` is used in both:
- At build time: blog pages, site metadata, sitemap and `robots.txt` are baked into the HTML. A failed read throws, so an empty site is never published.
- In the browser: the home page counter settings, the contact form, the `log_letter_checked` RPC and the admin dashboard (`src/lib/admin.ts`).

**Security is in the database.** Row-level security and column grants are what protect data; the admin check in the UI is only UX. An admin is a row in `public.admins`, not merely a signed-in user. RLS hides rows instead of raising errors, so admin writes chain `.select('id')` and treat an empty result as "Not authorized". `site_settings` is publicly readable, so never put a private value in it.

**Bot check.** Visitors write only through `send_contact_message` and `log_letter_checked`, which verify a Turnstile token inside Postgres (`http` extension, Vault secret `turnstile_secret`). `src/lib/captcha.ts` gets the token; the site key there is public.

**Publishing.** Triggers on `blog_posts` and `site_settings` call a Cloudflare deploy hook (Vault secret `cloudflare_deploy_hook`) to rebuild the site. The `site_settings` trigger lists its columns, so a new build-time setting must be added to that list. A changed blog slug is recorded in `redirects`, which the build turns into `out/_redirects`. The `_` slug in `blog/[slug]/page.tsx` is deliberate: static export fails on an empty param list.

**Contact email.** A trigger sends new `contact_messages` through Resend if the Vault secret `resend_api_key` exists.

**Letters.** `src/lib/letters.ts` holds the templates and fills their `[tokens]` at render time (the date is set in the browser, never at build). `LetterPreview` lays the page out at a fixed A4 width and scales it with CSS for the screen; `src/app/page.tsx` removes the scale in `html2canvas`'s `onclone`, so the PDF is the same on every device. html2canvas ignores `object-fit`, so images use max sizes. Logging the letter is best-effort and must never block the download.

**Schema changes** go in a new migration file; the initial one is meant to be run once.

## Deployment

Cloudflare **Pages**: production branch `main`, build `npm run build`, output `out`, served at https://letterhead.texodus.tech. Pushing to `main` deploys.
