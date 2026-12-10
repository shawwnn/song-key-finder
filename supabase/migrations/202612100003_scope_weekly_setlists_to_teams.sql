begin;

create table public.setlist_teams (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 200)
);

create table public.setlist_team_members (
  team_id uuid not null references public.setlist_teams(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (team_id, user_id)
);

alter table public.setlists
  add column team_id uuid not null references public.setlist_teams(id);

alter table public.setlist_teams enable row level security;
alter table public.setlist_team_members enable row level security;

revoke all on table public.setlist_teams, public.setlist_team_members,
  public.setlists, public.setlist_items, public.songs from public, anon, authenticated;
grant select on table public.setlist_teams, public.setlist_team_members,
  public.setlists, public.setlist_items, public.songs to authenticated;

create policy "Members can read their own setlist memberships"
  on public.setlist_team_members for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Members can read their setlist teams"
  on public.setlist_teams for select to authenticated
  using (id in (select team_id from public.setlist_team_members));

create policy "Members can read their team setlists"
  on public.setlists for select to authenticated
  using (team_id in (select team_id from public.setlist_team_members));

create policy "Members can read songs on their team setlists"
  on public.setlist_items for select to authenticated
  using (setlist_id in (select id from public.setlists));

create policy "Members can read catalog songs on visible setlists"
  on public.songs for select to authenticated
  using (id in (select song_id from public.setlist_items));

commit;
