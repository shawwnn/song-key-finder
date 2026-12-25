create function private.guard_song_leader_setlist_team() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.team_id is distinct from old.team_id and exists (
    select 1 from public.setlist_items as i join public.setlist_roster_members as r
      on r.id = i.song_leader_member_id
    where i.setlist_id = old.id and r.team_id is distinct from new.team_id
  ) then raise exception 'Setlist team conflicts with Song Leader'; end if;
  return new;
end;
$$;
revoke all on function private.guard_song_leader_setlist_team() from public, anon, authenticated;
create trigger guard_song_leader_setlist_team before update of team_id on public.setlists
  for each row execute function private.guard_song_leader_setlist_team();
