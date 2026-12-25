begin;
create function public.match_community_recording(p_post uuid, p_existing uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare target uuid; previous uuid;
begin
  perform private.community_require_access();
  perform 1 from public.song_posts where id in (p_post, p_existing) order by id for update;
  if not exists (select 1 from public.song_posts where id = p_post and poster_id = auth.uid()
    and deleted_at is null) then raise exception 'Post owner required' using errcode = '42501'; end if;
  target := private.community_ensure_recording(p_existing);
  select recording_id into previous from private.community_post_links where post_id = p_post;
  if previous = target then return; end if;
  if previous is not null then
    perform 1 from private.community_recordings where id = previous for update;
    if exists (select 1 from private.community_confirmations where recording_id = previous)
      or exists (select 1 from private.community_suggestions where recording_id = previous and author_id is not null)
      or exists (select 1 from private.community_recordings where id = previous and (admin_override or key_changes))
      or (select count(*) from private.community_post_links where recording_id = previous) > 1
    then raise exception 'Existing review requires admin unlink' using errcode = '22023'; end if;
  end if;
  insert into private.community_post_links(post_id, recording_id) values (p_post, target)
  on conflict (post_id) do update set recording_id = excluded.recording_id;
  perform private.community_log(target, 'match', jsonb_build_object('post', p_post));
end;
$$;
revoke all on function public.match_community_recording(uuid, uuid) from public, anon;
grant execute on function public.match_community_recording(uuid, uuid) to authenticated;
commit;
