begin;
create function public.unlink_community_recording(p_post uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare previous uuid;
begin
  if not private.is_saved_song_admin() then raise exception 'Admin required' using errcode = '42501'; end if;
  perform 1 from public.song_posts where id = p_post and deleted_at is null for update;
  if not found then raise exception 'Post unavailable' using errcode = '22023'; end if;
  delete from private.community_post_links where post_id = p_post returning recording_id into previous;
  if previous is null then return; end if;
  perform private.community_ensure_recording(p_post);
  perform private.community_log(previous, 'unlink', jsonb_build_object('post', p_post));
end;
$$;
revoke all on function public.unlink_community_recording(uuid) from public, anon;
grant execute on function public.unlink_community_recording(uuid) to authenticated;
commit;
