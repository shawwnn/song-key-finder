create function private.require_setlist_team(p_setlist uuid) returns uuid
language plpgsql stable set search_path = '' as $$
declare v_team uuid;
begin
  select lists.team_id into v_team from public.setlists as lists
    join public.setlist_team_members as members on members.team_id = lists.team_id
    where lists.id = p_setlist and members.user_id = auth.uid();
  if not found then raise exception using errcode = '42501', message = 'SETLIST_ACCESS_DENIED'; end if;
  return v_team;
end;
$$;

revoke all on function private.require_setlist_team(uuid) from public, anon, authenticated;
