begin;
create function private.community_google_email(p_user uuid) returns text
language sql stable security definer set search_path = '' as $$
  select lower(btrim(u.email)) from auth.users u
  where u.id = p_user and u.email_confirmed_at is not null and exists (
    select 1 from auth.identities i where i.user_id = u.id and i.provider = 'google'
      and lower(i.identity_data ->> 'email') = lower(btrim(u.email))
      and i.identity_data ->> 'email_verified' = 'true'
  );
$$;
create function private.community_require_access() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.has_app_access() then raise exception 'Access denied' using errcode = '42501'; end if;
end;
$$;
revoke all on function private.community_google_email(uuid), private.community_require_access()
  from public, anon, authenticated;
commit;
