-- Schema, permissions and automation for the letterhead generator.
-- Run once in the Supabase SQL editor, or with `supabase db push`.

create extension if not exists pg_net;

-- ---------------------------------------------------------------- tables --

-- Who may use the dashboard. Being signed in is not enough on its own.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table public.site_settings (
  id                  int primary key default 1 check (id = 1),
  meta_title          text not null,
  meta_description    text not null,
  robots_txt          text not null default E'User-agent: *\nAllow: /',
  google_verification text not null default '',
  show_counter        boolean not null default true,
  total_generated     int not null default 0
);

create table public.blog_posts (
  id               bigint generated always as identity primary key,
  title            text not null,
  slug             text not null unique check (slug ~ '^[a-z0-9_-]+$'),
  excerpt          text not null,
  content          text not null,
  featured_image   text,
  meta_title       text,
  meta_description text,
  published        boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table public.redirects (
  source      text primary key,
  destination text not null,
  created_at  timestamptz not null default now()
);

create table public.generated_letters (
  id               bigint generated always as identity primary key,
  company_name     text not null,
  employee_name    text not null,
  employee_email   text not null,
  employee_website text,
  ip_address       text,
  created_at       timestamptz not null default now()
);

create table public.contact_messages (
  id         bigint generated always as identity primary key,
  name       text not null check (char_length(name) between 2 and 200),
  whatsapp   text not null check (char_length(whatsapp) between 10 and 50),
  message    text not null check (char_length(message) between 10 and 5000),
  created_at timestamptz not null default now()
);

insert into public.site_settings (meta_title, meta_description, google_verification, total_generated)
values (
  'Free Letterhead Generator',
  'Create professional letterheads for free. Easy to use, customizable and download as PDF.',
  'DLAxNrEy7wBocc93W78ZZWzhq9n7dve6leRSDjIbufM',
  4
);

-- ----------------------------------------------------------- permissions --

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

alter table public.admins            enable row level security;
alter table public.site_settings     enable row level security;
alter table public.blog_posts        enable row level security;
alter table public.redirects         enable row level security;
alter table public.generated_letters enable row level security;
alter table public.contact_messages  enable row level security;

revoke all on public.admins, public.site_settings, public.blog_posts, public.redirects,
              public.generated_letters, public.contact_messages from anon, authenticated;

grant select on public.site_settings, public.blog_posts, public.redirects to anon, authenticated;
grant insert (name, whatsapp, message) on public.contact_messages to anon, authenticated;
grant update on public.site_settings to authenticated;
grant insert, update, delete on public.blog_posts to authenticated;
grant select on public.generated_letters, public.contact_messages to authenticated;

create policy "public read"    on public.site_settings for select to anon, authenticated using (true);
create policy "admin update"   on public.site_settings for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "read published" on public.blog_posts for select to anon, authenticated using (published);
create policy "admin all"      on public.blog_posts for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "public read"    on public.redirects for select to anon, authenticated using (true);

create policy "admin read"     on public.generated_letters for select to authenticated
  using ((select public.is_admin()));

create policy "anyone can send" on public.contact_messages for insert to anon, authenticated with check (true);
create policy "admin read"      on public.contact_messages for select to authenticated
  using ((select public.is_admin()));

-- ------------------------------------------------------- letter counter --

-- The only way for visitors to add to the log or the counter.
create function public.log_letter(
  company_name text, employee_name text, employee_email text, employee_website text default null
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  headers json := nullif(current_setting('request.headers', true), '')::json;
begin
  insert into public.generated_letters (company_name, employee_name, employee_email, employee_website, ip_address)
  values (
    left(log_letter.company_name, 200),
    left(log_letter.employee_name, 200),
    left(log_letter.employee_email, 320),
    left(log_letter.employee_website, 500),
    coalesce(left(trim(split_part(headers ->> 'x-forwarded-for', ',', 1)), 64), 'unknown')
  );
  update public.site_settings set total_generated = total_generated + 1 where id = 1;
end $$;

revoke execute on function public.log_letter(text, text, text, text) from public;
grant execute on function public.log_letter(text, text, text, text) to anon, authenticated;

-- ------------------------------------------- blog timestamps, redirects --

create function public.blog_post_changed() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    new.updated_at := now();
    if new.slug <> old.slug then
      insert into public.redirects (source, destination)
      values ('/blog/' || old.slug, '/blog/' || new.slug)
      on conflict (source) do update set destination = excluded.destination;
    end if;
  end if;
  -- A live post must never be shadowed by an old redirect.
  delete from public.redirects where source = '/blog/' || new.slug;
  return new;
end $$;

create trigger blog_post_changed before insert or update on public.blog_posts
  for each row execute function public.blog_post_changed();

-- ----------------------------------------------- rebuild site on publish --

-- Does nothing until a Vault secret named `cloudflare_deploy_hook` exists.
create function public.rebuild_site() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  hook text;
begin
  select decrypted_secret into hook from vault.decrypted_secrets where name = 'cloudflare_deploy_hook';
  if hook is not null then
    perform net.http_post(url := hook, body := '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'rebuild_site failed: %', sqlerrm;
  return null;
end $$;

create trigger rebuild_site after insert or update or delete on public.blog_posts
  for each statement execute function public.rebuild_site();

-- Lists columns so that the letter counter does not start a build.
create trigger rebuild_site
  after update of meta_title, meta_description, robots_txt, google_verification on public.site_settings
  for each statement execute function public.rebuild_site();

-- ------------------------------------------------- contact notification --

-- Does nothing until a Vault secret named `resend_api_key` exists.
create function public.email_contact_message() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  api_key text;
begin
  select decrypted_secret into api_key from vault.decrypted_secrets where name = 'resend_api_key';
  if api_key is not null then
    perform net.http_post(
      url     := 'https://api.resend.com/emails',
      headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || api_key),
      body    := jsonb_build_object(
        'from',    'Letterhead Gen <onboarding@resend.dev>',
        'to',      'faizan@texodus.tech',
        'subject', 'New Contact Message from ' || regexp_replace(new.name, '[\r\n]+', ' ', 'g'),
        'text',    format(E'Name: %s\nWhatsApp: %s\n\n%s', new.name, new.whatsapp, new.message)
      )
    );
  end if;
  return null;
exception when others then
  raise warning 'email_contact_message failed: %', sqlerrm;
  return null;
end $$;

create trigger email_contact_message after insert on public.contact_messages
  for each row execute function public.email_contact_message();

revoke execute on function public.blog_post_changed(), public.rebuild_site(), public.email_contact_message()
  from public, anon, authenticated;
