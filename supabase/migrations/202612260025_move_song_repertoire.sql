create function private.move_song_repertoire(p_source uuid, p_target uuid) returns void
language plpgsql set search_path = '' as $$
begin
  insert into public.team_repertoire(team_id, song_id, added_by, added_at)
    select team_id, p_target, added_by, added_at from public.team_repertoire where song_id = p_source
    on conflict (team_id, song_id) do nothing;
  delete from public.team_repertoire where song_id = p_source;
end;
$$;
revoke all on function private.move_song_repertoire(uuid, uuid) from public, anon, authenticated;
