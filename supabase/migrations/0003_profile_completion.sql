-- Profile completion never changes account status, membership or roles.
alter table public.profiles drop constraint if exists profiles_account_status_check;
alter table public.profiles add constraint profiles_account_status_check check (account_status in ('pending','approved','rejected','suspended'));
create or replace function public.complete_own_profile(display_name text, mobile text, organization text)
returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if display_name is null or mobile is null or organization is null or length(trim(display_name)) not between 2 and 120 or mobile !~ '^\+9779[0-9]{9}$' or length(trim(organization)) not between 2 and 160 then raise exception 'Provide a valid name, Nepal mobile number and organization'; end if;
 update public.profiles set full_name=trim(display_name),phone=mobile,requested_organization=trim(organization) where id=auth.uid();
 if not found then raise exception 'Profile unavailable'; end if;
end $$;
revoke all on function public.complete_own_profile(text,text,text) from public;
grant execute on function public.complete_own_profile(text,text,text) to authenticated;
