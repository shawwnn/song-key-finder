-- Local PostgreSQL test substitute for the Supabase auth schema.
create role anon;
create role authenticated;
create role service_role nologin bypassrls;
create schema auth;
create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz, raw_user_meta_data jsonb);
create table auth.identities(user_id uuid references auth.users(id) on delete cascade,
  provider text, identity_data jsonb);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
grant usage on schema auth to anon, authenticated, service_role;
