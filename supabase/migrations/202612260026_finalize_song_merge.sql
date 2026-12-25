create function private.finalize_song_merge(p_concern uuid, p_source uuid, p_target uuid, p_snapshot jsonb)
returns void language plpgsql set search_path = '' as $$
begin
  insert into public.song_duplicate_audit(concern_id, action, actor_id, snapshot)
    select id, 'merged', auth.uid(), jsonb_build_object(
      'primary_concern', p_concern, 'source', p_source, 'target', p_target, 'records', p_snapshot)
    from public.song_duplicate_concerns
    where status = 'pending' and (song_a = p_source or song_b = p_source);
  update public.songs set merged_into = p_target, archived_at = now() where id = p_source;
  update public.song_duplicate_concerns set status = 'merged', resolved_at = now(), resolved_by = auth.uid()
    where status = 'pending' and (song_a = p_source or song_b = p_source);
  perform private.refresh_song_concerns(p_target);
end;
$$;
revoke all on function private.finalize_song_merge(uuid, uuid, uuid, jsonb) from public, anon, authenticated;
