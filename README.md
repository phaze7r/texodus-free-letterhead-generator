# "Important Notice: The site is down for an unknown timeframe due to resources issues over the amazon servers the site wont work for you" However you can host this on your own servers it will work just fine.

# TexHead - Free Letterhead Generator for Biz Owners

A professional, free-to-use letterhead generator built with Next.js. Create, preview, and download customized letterheads as high-quality PDFs instantly.

## Features

- **Dynamic Content:** Real-time updates for company info, employee details, and letter body.
- **Live Preview:** See your changes instantly as you type.
- **Logo Support:** Upload and position your company logo.
- **Smart Signatures:**
  - **Draw:** Sign directly on the screen (touch/mouse).
  - **Type:** Generate a styled signature automatically.
  - **Upload:** Use your own signature image.
- **PDF Export:** download a clean, print-ready PDF (A4 format).

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Styling:** Tailwind CSS
- **Components:** shadcn/ui
- **Database and admin login:** Supabase
- **PDF Generation:** html2canvas + jsPDF

---

## Local development

Needs Node.js 22.

1. `npm install`
2. Set up Supabase (below), then copy `.env.example` to `.env.local` and fill it in.
3. `npm run dev` and open http://localhost:9002

## Deploy for free: Supabase + Cloudflare

### 1. Supabase
1. Create a project at https://supabase.com.
2. In **SQL Editor**, run all of `supabase/migrations/20261225000000_init.sql` once.
3. In **Authentication > Users**, add your user (email and password, auto-confirmed).
4. In **Authentication > Sign In / Providers**, turn off new user sign-ups.
5. Make that user an admin, in the SQL Editor:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
   ```
6. Copy the project URL and the **publishable** key. Never use the secret key here.

### 2. Cloudflare
1. **Workers & Pages > Create > Import a repository**, and pick this repo and the branch to deploy.
2. Name the project `texodus-letterhead` (it must match `wrangler.jsonc`).
3. Build command `npm run build`, deploy command `npx wrangler deploy`.
4. Add these **build** variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
   and `NEXT_PUBLIC_SITE_URL` (your `https://texodus-letterhead.<subdomain>.workers.dev` address).

The dashboard is at `/mashar`.

### 3. Rebuild when you publish (needed for blog posts)
Pages are built ahead of time, so changes to posts or SEO settings need a rebuild.
In Cloudflare, open the Worker's **Settings > Builds > Deploy Hooks**, create a hook, then run in Supabase:
```sql
select vault.create_secret('PASTE_HOOK_URL', 'cloudflare_deploy_hook');
```

### 4. Email for contact messages (optional)
```sql
select vault.create_secret('PASTE_RESEND_KEY', 'resend_api_key');
```

Free Supabase projects pause after about a week without activity. Restore it from the Supabase dashboard.

## License

This project is licensed under the MIT License.
