begin;

create table public.setlist_roster_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.setlist_teams(id) on delete cascade,
  display_name text not null check (
    display_name = btrim(display_name)
    and char_length(display_name) between 1 and 120
  ),
  auth_user_id uuid references auth.users(id) on delete set null,
  unique (team_id, display_name)
);

alter table public.setlist_roster_members enable row level security;
revoke all on public.setlist_roster_members from public, anon, authenticated;
grant select on public.setlist_roster_members to authenticated;

create policy "Members can read their team roster"
  on public.setlist_roster_members for select to authenticated
  using (team_id in (select team_id from public.setlist_team_members));

alter table public.setlists
  add column praise_leader_member_id uuid references public.setlist_roster_members(id),
  add column worship_leader_member_id uuid references public.setlist_roster_members(id);

commit;
