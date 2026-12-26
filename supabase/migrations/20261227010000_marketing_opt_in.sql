-- Who asked to receive offers. Only these addresses may be emailed about them.
alter table public.generated_letters add column marketing_opt_in boolean not null default false;

drop function public.log_letter_checked(text, text, text, text, text);
create function public.log_letter_checked(
  company_name text, employee_name text, employee_email text, employee_website text, captcha text,
  marketing_opt_in boolean default false
) returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.captcha_ok(captcha) then raise exception 'captcha failed'; end if;
  perform public.log_letter(company_name, employee_name, employee_email, employee_website);
  if log_letter_checked.marketing_opt_in then
    update public.generated_letters set marketing_opt_in = true
    where id = currval(pg_get_serial_sequence('public.generated_letters', 'id'));
  end if;
end $$;

revoke execute on function public.log_letter_checked(text, text, text, text, text, boolean) from public;
grant execute on function public.log_letter_checked(text, text, text, text, text, boolean) to anon, authenticated;
