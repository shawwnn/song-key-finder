create function private.guard_slot_leader_team() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_team uuid; v_member_team uuid;
begin
  if new.song_leader_member_id is null then return new; end if;
  select team_id into v_team from public.setlists where id = new.setlist_id for share;
  select team_id into v_member_team from public.setlist_roster_members
    where id = new.song_leader_member_id for share;
  if v_team is null or v_member_team is distinct from v_team then
    raise exception 'Song Leader must belong to the setlist team';
  end if;
  return new;
end;
$$;
revoke all on function private.guard_slot_leader_team() from public, anon, authenticated;
create trigger guard_slot_leader_team before insert or update of setlist_id, song_leader_member_id
  on public.setlist_items for each row execute function private.guard_slot_leader_team();
