begin;
create function private.community_ensure_recording(p_post uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare post public.song_posts; recording uuid; tonic private.community_tonic;
begin
  perform private.community_require_access();
  select * into post from public.song_posts where id = p_post and deleted_at is null for update;
  if not found then raise exception 'Post unavailable' using errcode = '22023'; end if;
  select recording_id into recording from private.community_post_links where post_id = p_post;
  if found then return recording; end if;
  tonic := private.community_tonic(post.key_tonic);
  insert into private.community_recordings(original_key, original_mode, displayed_key, displayed_mode)
  values (tonic, post.mode, tonic, post.mode) returning id into recording;
  insert into private.community_post_links(post_id, recording_id) values (p_post, recording);
  insert into private.community_suggestions(recording_id, tonic, mode)
  values (recording, tonic, post.mode);
  return recording;
end;
$$;
revoke all on function private.community_ensure_recording(uuid) from public, anon, authenticated;
commit;
