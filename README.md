# Texodus Letterhead Generator

Free letterheads for businesses: pick a template and a design, sign, and download a print-ready A4 PDF.

**Live:** https://letterhead.texodus.tech

![The generator](docs/screenshots/generator.png)

On a phone:

<img src="docs/screenshots/mobile.png" alt="Mobile view" width="260">

## Features

- 16 letter templates (hiring, certificates, career changes, conduct and exit, business) that fill in names, company and date
- Five numbered steps with a live A4 preview and a download button that says what is still missing
- Three page designs (Classic, Modern, Minimal) with your own accent colour
- Logo upload, and drawn, typed or uploaded signatures
- Bot protection (Cloudflare Turnstile), checked in the database
- Search and answer-engine friendly: `robots.txt`, `sitemap.xml`, `sitemap.txt`, `llms.txt` and FAQ structured data
- Blog and contact form; works on phones

## Tech Stack

Next.js 15 (static export), Tailwind CSS, shadcn/ui, Supabase, html2canvas + jsPDF, Cloudflare Pages and Turnstile.

---

## Local development

Needs Node.js 22.

1. `npm install`
2. Set up Supabase (below), then copy `.env.example` to `.env.local` and fill it in.
3. `npm run dev` and open http://localhost:9002

## Deploy for free: Supabase + Cloudflare

### 1. Supabase
1. Create a project at https://supabase.com.
2. In **SQL Editor**, run each file in `supabase/migrations/` once, in name order.
3. In **Authentication > Users**, add your user (email and password, auto-confirmed).
4. In **Authentication > Sign In / Providers**, turn off new user sign-ups.
5. Make that user an admin, in the SQL Editor:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
   ```
6. Copy the project URL and the **publishable** key. Never use the secret key here.

### Bot check (Turnstile)
1. In Cloudflare, open **Turnstile**, add a widget for your domain and `localhost`.
2. Put its **site key** in `src/lib/captcha.ts`.
3. Store its **secret key** in Supabase (SQL Editor). Never commit it:
   ```sql
   select vault.create_secret('PASTE_SECRET_KEY', 'turnstile_secret');
   ```
Without the secret the check is skipped.

### 2. Cloudflare Pages
1. **Workers & Pages > Create > Pages > Connect to Git**, and pick this repo.
2. Production branch `main`, build command `npm run build`, output directory `out`.
3. Add these **build** variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
   and `NEXT_PUBLIC_SITE_URL` (the address the site is served from).
4. Optional: add your domain under **Custom domains**.

### 3. Rebuild when you publish (needed for blog posts)
Pages are built ahead of time, so changes to posts or SEO settings need a rebuild.
In Cloudflare, open the Pages project's **Settings > Builds & deployments > Deploy hooks**, create a hook, then run in Supabase:
```sql
select vault.create_secret('PASTE_HOOK_URL', 'cloudflare_deploy_hook');
```

### 4. Email for contact messages (optional)
```sql
select vault.create_secret('PASTE_RESEND_KEY', 'resend_api_key');
```

Free Supabase projects pause after about a week without activity. Restore it from the Supabase dashboard.

## Contributing

1. Fork, branch from `main`, and use your own Supabase project (see "Deploy for free" above). Never point development at someone else's: every download is logged.
2. Before opening a pull request, run `npm test`, `npm run typecheck` and `npm run build`. The build ignores type errors, so `typecheck` matters.
3. **New template:** add an entry to `src/lib/letters.ts`. `[Recipient Name]`, `[Recipient Designation]`, `[Company Name]`, `[Your Name]`, `[Your Title]` and `[Date]` fill in automatically; any other `[bracket]` must be replaced by the user before download.
4. **New page design:** add it to `LetterDetails['design']`, the buttons in `letter-form.tsx` and the styles in `letter-preview.tsx`. Then download a PDF and check it; the preview is not proof.
5. **Database changes:** add a new file in `supabase/migrations/`; do not edit an applied one.

## License

This project is licensed under the MIT License.
