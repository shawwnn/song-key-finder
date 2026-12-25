create function public.read_setlist_song_leaders(p_setlist uuid)
returns table(member_id uuid, display_name text, praise_suggested boolean, worship_suggested boolean)
language plpgsql stable security definer set search_path = '' as $$
declare v_team uuid; v_praise uuid; v_worship uuid;
begin
  v_team := private.require_setlist_team(p_setlist);
  v_praise := private.section_song_leader(p_setlist, 'praise');
  v_worship := private.section_song_leader(p_setlist, 'worship');
  return query select r.id, r.display_name, coalesce(r.id = v_praise, false), coalesce(r.id = v_worship, false)
    from public.setlist_roster_members as r where r.team_id = v_team order by r.display_name, r.id;
end;
$$;
revoke all on function public.read_setlist_song_leaders(uuid) from public, anon;
grant execute on function public.read_setlist_song_leaders(uuid) to authenticated;
