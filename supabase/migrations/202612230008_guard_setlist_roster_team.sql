create function private.guard_setlist_roster_team() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_member uuid;
  v_team uuid;
begin
  for v_member in
    select distinct id from unnest(array[new.praise_leader_member_id, new.worship_leader_member_id]) as refs(id)
    where id is not null order by id
  loop
    select team_id into v_team from public.setlist_roster_members where id = v_member for share;
    if not found or v_team is distinct from new.team_id then
      raise exception 'Leader must belong to the setlist team';
    end if;
  end loop;
  return new;
end;
$$;

revoke all on function private.guard_setlist_roster_team() from public, anon, authenticated;

create trigger setlists_guard_roster_team
  before insert or update of team_id, praise_leader_member_id, worship_leader_member_id on public.setlists
  for each row execute function private.guard_setlist_roster_team();
