create function public.read_setlist_song_previews_with_leader(p_setlist uuid, p_songs uuid[])
returns table(item_id uuid, song_id uuid, version_id uuid, service_date date, section text,
  section_leader text, service_key text, youtube_url text, artist text, song_leader text)
language plpgsql stable security definer set search_path = '' as $$
declare v_team uuid := private.require_setlist_team(p_setlist);
begin
  if p_songs is null or cardinality(p_songs) > 50 then raise exception 'Invalid song list'; end if;
  return query select distinct on (h.song_id) h.* from private.team_song_history_with_leader(v_team, p_songs) as h
    order by h.song_id, h.service_date desc, h.item_id desc;
end;
$$;
revoke all on function public.read_setlist_song_previews_with_leader(uuid, uuid[]) from public, anon;
grant execute on function public.read_setlist_song_previews_with_leader(uuid, uuid[]) to authenticated;
