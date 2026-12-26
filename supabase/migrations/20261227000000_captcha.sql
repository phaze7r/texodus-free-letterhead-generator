-- Bot check (Cloudflare Turnstile), verified in the database so it cannot be skipped.
-- Needs a Vault secret named `turnstile_secret`; without it every request is let through.
create extension if not exists http with schema extensions;

create function public.captcha_ok(token text) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  secret text;
  reply text;
begin
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'turnstile_secret';
  if secret is null then return true; end if;
  if coalesce(token, '') = '' or length(token) > 2048 then return false; end if;
  select content into reply from extensions.http_post(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    'secret=' || extensions.urlencode(secret) || '&response=' || extensions.urlencode(token),
    'application/x-www-form-urlencoded'
  );
  return coalesce((reply::jsonb ->> 'success')::boolean, false);
exception when others then
  raise warning 'captcha_ok failed: %', sqlerrm;
  return false;
end $$;

create function public.send_contact_message(name text, whatsapp text, message text, captcha text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.captcha_ok(captcha) then raise exception 'captcha failed'; end if;
  insert into public.contact_messages (name, whatsapp, message)
  values (send_contact_message.name, send_contact_message.whatsapp, send_contact_message.message);
end $$;

create function public.log_letter_checked(
  company_name text, employee_name text, employee_email text, employee_website text, captcha text
) returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.captcha_ok(captcha) then raise exception 'captcha failed'; end if;
  perform public.log_letter(company_name, employee_name, employee_email, employee_website);
end $$;

revoke execute on function public.captcha_ok(text) from public, anon, authenticated;
revoke execute on function public.send_contact_message(text, text, text, text),
                            public.log_letter_checked(text, text, text, text, text) from public;
grant execute on function public.send_contact_message(text, text, text, text),
                          public.log_letter_checked(text, text, text, text, text) to anon, authenticated;

-- Close the unchecked routes. Run only once the site that calls the functions above is live.
revoke execute on function public.log_letter(text, text, text, text) from anon, authenticated;
revoke insert (name, whatsapp, message) on public.contact_messages from anon, authenticated;
drop policy "anyone can send" on public.contact_messages;
