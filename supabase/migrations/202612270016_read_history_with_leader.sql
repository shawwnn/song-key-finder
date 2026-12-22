create function public.read_setlist_song_history_with_leader(
  p_setlist uuid, p_song uuid, p_limit integer, p_offset integer
) returns table(item_id uuid, song_id uuid, version_id uuid, service_date date, section text,
  section_leader text, service_key text, youtube_url text, artist text, song_leader text)
language plpgsql stable security definer set search_path = '' as $$
declare v_team uuid := private.require_setlist_team(p_setlist);
begin
  if p_limit is null or p_limit not between 1 and 100 or p_offset is null or p_offset < 0 then
    raise exception 'Invalid history page';
  end if;
  return query select h.* from private.team_song_history_with_leader(v_team, array[p_song]) as h
    order by h.service_date desc, h.item_id desc limit p_limit offset p_offset;
end;
$$;
revoke all on function public.read_setlist_song_history_with_leader(uuid, uuid, integer, integer) from public, anon;
grant execute on function public.read_setlist_song_history_with_leader(uuid, uuid, integer, integer) to authenticated;
