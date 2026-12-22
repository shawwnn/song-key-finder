create function private.section_song_leader(p_setlist uuid, p_section text) returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare v_team uuid; v_member uuid; v_user uuid; v_matches uuid[];
begin
  if p_section is null or p_section not in ('praise', 'worship') then return null; end if;
  select team_id,
    case when p_section = 'praise' then praise_leader_member_id else worship_leader_member_id end,
    case when p_section = 'praise' then praise_leader_id else worship_leader_id end
    into v_team, v_member, v_user from public.setlists where id = p_setlist;
  if v_member is not null then
    return (select id from public.setlist_roster_members where id = v_member and team_id = v_team);
  end if;
  if v_user is null then return null; end if;
  select array_agg(id order by id) into v_matches from public.setlist_roster_members
    where team_id = v_team and auth_user_id = v_user;
  if cardinality(v_matches) = 1 then return v_matches[1]; end if;
  return null;
end;
$$;
revoke all on function private.section_song_leader(uuid, text) from public, anon, authenticated;
