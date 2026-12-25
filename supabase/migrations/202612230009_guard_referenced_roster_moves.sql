create function private.guard_referenced_roster_move() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.team_id is distinct from old.team_id and exists (
    select 1 from public.setlists
    where (praise_leader_member_id = old.id or worship_leader_member_id = old.id)
      and team_id is distinct from new.team_id
  ) then
    raise exception 'Cannot move a roster member referenced by another team';
  end if;
  return new;
end;
$$;

revoke all on function private.guard_referenced_roster_move() from public, anon, authenticated;

create trigger roster_guard_team_move
  before update of team_id on public.setlist_roster_members
  for each row execute function private.guard_referenced_roster_move();
