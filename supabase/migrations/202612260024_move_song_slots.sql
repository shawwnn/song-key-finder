create function private.move_song_slots(p_source uuid, p_target uuid) returns void
language plpgsql set search_path = '' as $$
declare i record; v_version uuid;
begin
  for i in select item.id, item.service_key, item.youtube_url, v.artist
    from public.setlist_items as item left join public.song_versions as v on v.id = item.song_version_id
    where item.song_id = p_source order by item.setlist_id, item.id loop
    v_version := private.ensure_song_version(p_target, i.service_key, i.youtube_url, i.artist);
    update public.setlist_items set song_id = p_target, song_version_id = v_version where id = i.id;
  end loop;
end;
$$;
revoke all on function private.move_song_slots(uuid, uuid) from public, anon, authenticated;
