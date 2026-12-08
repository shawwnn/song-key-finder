do $$
begin
  create type public.saved_song_admin_role as enum ('admin');
exception
  when duplicate_object then null;
end
$$;

create table if not exists public.saved_song_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role public.saved_song_admin_role not null default 'admin',
  granted_at timestamptz not null default now(),
  granted_by uuid references auth.users(id) on delete set null,
  revoked_at timestamptz
);

create index if not exists saved_song_admins_active_idx
  on public.saved_song_admins (user_id)
  where revoked_at is null;

alter table public.saved_song_admins enable row level security;
revoke all on table public.saved_song_admins from anon, authenticated;

alter table public.saved_songs
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.admin_saved_song_operations (
  operation_id uuid primary key,
  admin_user_id uuid not null references auth.users(id) on delete restrict,
  -- Keep this UUID after a delete so the operation remains replayable and auditable.
  saved_song_id uuid not null,
  target_user_id uuid not null references auth.users(id) on delete cascade,
  action text not null check (action in ('update', 'delete')),
  request_hash text not null check (char_length(request_hash) between 1 and 128),
  before_row jsonb,
  after_row jsonb,
  created_at timestamptz not null default now()
);

create index if not exists admin_saved_song_operations_target_idx
  on public.admin_saved_song_operations (target_user_id, created_at desc);

alter table public.admin_saved_song_operations enable row level security;
revoke all on table public.admin_saved_song_operations from anon, authenticated;

create schema if not exists private;

create or replace function private.is_saved_song_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.saved_song_admins
    where user_id = (select auth.uid())
      and role = 'admin'::public.saved_song_admin_role
      and revoked_at is null
  );
$$;

revoke all on function private.is_saved_song_admin() from public, anon;
grant execute on function private.is_saved_song_admin() to authenticated;

create or replace function private.touch_saved_song_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function private.prevent_saved_song_owner_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.user_id is distinct from old.user_id then
    raise exception using
      errcode = '42501',
      message = 'saved_songs.user_id is immutable';
  end if;
  return new;
end;
$$;

drop trigger if exists saved_songs_touch_updated_at on public.saved_songs;
create trigger saved_songs_touch_updated_at
before update on public.saved_songs
for each row execute function private.touch_saved_song_updated_at();

drop trigger if exists saved_songs_owner_immutable on public.saved_songs;
create trigger saved_songs_owner_immutable
before update on public.saved_songs
for each row execute function private.prevent_saved_song_owner_change();

drop policy if exists "Users can view their own saved songs" on public.saved_songs;
create policy "Users and admins can view saved songs"
  on public.saved_songs for select
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_saved_song_admin()));

drop policy if exists "Users can create their own saved songs" on public.saved_songs;
create policy "Users and admins can create saved songs"
  on public.saved_songs for insert
  to authenticated
  with check ((select auth.uid()) = user_id or (select private.is_saved_song_admin()));

drop policy if exists "Users can update their own saved songs" on public.saved_songs;
create policy "Users and admins can update saved songs"
  on public.saved_songs for update
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_saved_song_admin()))
  with check ((select auth.uid()) = user_id or (select private.is_saved_song_admin()));

drop policy if exists "Users can delete their own saved songs" on public.saved_songs;
create policy "Users and admins can delete saved songs"
  on public.saved_songs for delete
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_saved_song_admin()));
