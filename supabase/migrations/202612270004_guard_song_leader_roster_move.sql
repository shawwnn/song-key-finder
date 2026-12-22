create function private.guard_song_leader_roster_move() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.team_id is distinct from old.team_id and exists (
    select 1 from public.setlist_items as i join public.setlists as l on l.id = i.setlist_id
    where i.song_leader_member_id = old.id and l.team_id is distinct from new.team_id
  ) then raise exception 'Cannot move a Song Leader referenced by another team'; end if;
  return new;
end;
$$;
revoke all on function private.guard_song_leader_roster_move() from public, anon, authenticated;
create trigger guard_song_leader_roster_move before update of team_id on public.setlist_roster_members
  for each row execute function private.guard_song_leader_roster_move();
