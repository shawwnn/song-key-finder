begin;

-- Staged by default. Only the database operator may switch enforcement on.
create table private.app_access_settings (
  singleton boolean primary key default true check (singleton),
  enforced boolean not null default false
);
insert into private.app_access_settings (singleton) values (true);

create table private.app_access_grants (
  email text primary key check (email = lower(btrim(email)) and char_length(email) between 3 and 320),
  user_id uuid unique references auth.users(id) on delete set null,
  claimed_at timestamptz,
  active boolean not null default true,
  granted_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
alter table private.app_access_settings enable row level security;
alter table private.app_access_grants enable row level security;
revoke all on private.app_access_settings, private.app_access_grants from public, anon, authenticated;

create function private.has_app_access() returns boolean
language sql stable security definer set search_path = '' as $$
  select (select auth.uid()) is not null and (
    not (select enforced from private.app_access_settings where singleton)
    or exists (select 1 from private.app_access_grants
      where user_id = (select auth.uid()) and active and claimed_at is not null)
  );
$$;
revoke all on function private.has_app_access() from public, anon;
grant execute on function private.has_app_access() to authenticated;

-- A grant is claimed using verified Google identity data from Auth. A deleted account cannot
-- silently reclaim a previously bound grant because claimed_at is retained.
create function public.claim_app_access() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := auth.uid();
  verified_email text;
  is_enforced boolean;
begin
  if caller is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  select lower(btrim(u.email)) into verified_email
  from auth.users u
  where u.id = caller and u.email_confirmed_at is not null
    and exists (select 1 from auth.identities i where i.user_id = u.id and i.provider = 'google'
      and lower(i.identity_data ->> 'email') = lower(btrim(u.email))
      and i.identity_data ->> 'email_verified' = 'true');
  if verified_email is not null then
    update private.app_access_grants set user_id = caller, claimed_at = now(), updated_at = now()
    where email = verified_email and active and user_id is null and claimed_at is null;
  end if;
  select enforced into is_enforced from private.app_access_settings where singleton;
  return jsonb_build_object('enforced', is_enforced, 'allowed', exists (
    select 1 from private.app_access_grants where user_id = caller and active and claimed_at is not null
  ));
end;
$$;
revoke all on function public.claim_app_access() from public, anon;
grant execute on function public.claim_app_access() to authenticated;

create or replace function private.is_saved_song_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select (select private.has_app_access()) and exists (
    select 1 from public.saved_song_admins where user_id = (select auth.uid())
      and role = 'admin'::public.saved_song_admin_role and revoked_at is null
  );
$$;
revoke all on function private.is_saved_song_admin() from public, anon;
grant execute on function private.is_saved_song_admin() to authenticated;

create function public.admin_list_app_access()
returns table (email text, user_id uuid, active boolean, claimed_at timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_saved_song_admin() then raise exception 'Admin access required' using errcode = '42501'; end if;
  return query select g.email, g.user_id, g.active, g.claimed_at
    from private.app_access_grants g order by g.email;
end;
$$;

create function public.admin_set_app_access(p_email text, p_active boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare normalized text := lower(btrim(p_email));
begin
  if not private.is_saved_song_admin() then raise exception 'Admin access required' using errcode = '42501'; end if;
  if normalized is null or char_length(normalized) > 320
    or normalized !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or p_active is null then
    raise exception 'Invalid access request' using errcode = '22023';
  end if;
  if not p_active and exists (select 1 from private.app_access_grants
    where email = normalized and user_id = auth.uid()) then
    raise exception 'Cannot revoke your own access' using errcode = '22023';
  end if;
  insert into private.app_access_grants as grants (email, active, granted_by)
    values (normalized, p_active, auth.uid())
  on conflict (email) do update set active = excluded.active, granted_by = auth.uid(), updated_at = now(),
    claimed_at = case when grants.user_id is null and excluded.active
      then null else grants.claimed_at end;
end;
$$;
revoke all on function public.admin_list_app_access(), public.admin_set_app_access(text, boolean) from public, anon;
grant execute on function public.admin_list_app_access(), public.admin_set_app_access(text, boolean) to authenticated;


-- Preserve existing ownership and team policies on every current RLS table.
-- Bulletin reads remain public and its admin policy uses is_saved_song_admin().
do $$
declare t record;
begin
  for t in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p') and c.relrowsecurity
      and c.relname <> 'bulletin_entries'
  loop
    execute format('create policy app_access_required on public.%I as restrictive for all to authenticated using ((select private.has_app_access())) with check ((select private.has_app_access()))', t.relname);
  end loop;
end;
$$;

-- The hook must be installed separately by an authorized operator. It protects
-- client-callable SECURITY DEFINER RPCs that bypass table policies.
create function public.check_app_access_request() returns void
language plpgsql security definer set search_path = '' as $$
declare
  request_path text := current_setting('request.path', true);
  request_method text := current_setting('request.method', true);
  jwt_role text := auth.role();
begin
  perform set_config('app.access_hook_seen', 'true', true);
  if not (select enforced from private.app_access_settings where singleton) then return; end if;
  if jwt_role = 'service_role' then return; end if;
  if request_path = '/bulletin_entries' and request_method in ('GET', 'HEAD')
    and jwt_role in ('anon', 'authenticated') then return; end if;
  if jwt_role = 'authenticated' and request_path = '/rpc/claim_app_access'
    and request_method = 'POST' then return; end if;
  if jwt_role = 'authenticated' and (select private.has_app_access()) then return; end if;
  raise exception 'Application access required' using errcode = '42501';
end;
$$;
revoke all on function public.check_app_access_request() from public;
grant execute on function public.check_app_access_request() to anon, authenticated, service_role;

-- Allows an operator to verify the hook over the actual Data API while staged.
create function public.app_access_hook_probe() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(current_setting('app.access_hook_seen', true) = 'true', false);
$$;
revoke all on function public.app_access_hook_probe() from public, anon;
grant execute on function public.app_access_hook_probe() to authenticated;

commit;
