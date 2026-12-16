begin;

create table public.team_repertoire (
  team_id uuid not null references public.setlist_teams(id) on delete cascade,
  song_id uuid not null references public.songs(id) on delete cascade,
  added_by uuid references auth.users(id) on delete set null,
  added_at timestamptz not null default now(),
  primary key (team_id, song_id)
);

alter table public.team_repertoire enable row level security;
revoke all on table public.team_repertoire from public, anon, authenticated;
grant select on table public.team_repertoire to authenticated;

create policy "Members can read their team repertoire"
  on public.team_repertoire for select to authenticated
  using (team_id in (select team_id from public.setlist_team_members));

commit;
