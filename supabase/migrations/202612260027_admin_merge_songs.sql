create function public.admin_merge_songs(p_concern uuid, p_keep uuid, p_token text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare c public.song_duplicate_concerns; v_source uuid; v_snapshot jsonb;
begin
  perform private.require_song_admin();
  perform pg_advisory_xact_lock(260026, 1);
  select * into c from public.song_duplicate_concerns where id = p_concern for update;
  if not found or c.status <> 'pending' then raise exception 'CONCERN_NOT_PENDING'; end if;
  if p_keep is null or p_keep not in (c.song_a, c.song_b) then raise exception 'INVALID_SURVIVOR'; end if;
  v_source := case when p_keep = c.song_a then c.song_b else c.song_a end;
  if (select count(*) from public.songs where id in (p_keep, v_source) and merged_into is null) <> 2 then
    raise exception 'SONG_ARCHIVED';
  end if;
  v_snapshot := private.song_merge_snapshot(c.song_a, c.song_b);
  if p_token is null or p_token <> md5(v_snapshot::text) then raise exception 'MERGE_PREVIEW_CHANGED'; end if;
  if exists (select 1 from public.setlist_items where song_id in (p_keep, v_source)
      group by setlist_id having count(*) > 1) then raise exception 'MERGE_SERVICE_CONFLICT'; end if;
  if exists (select 1 from public.setlist_items where song_id = v_source
      and nullif(btrim(youtube_url), '') is not null and private.song_video_id(btrim(youtube_url)) is null) then
    raise exception 'MERGE_INVALID_LEGACY_VIDEO';
  end if;
  perform private.copy_song_versions(v_source, p_keep);
  perform private.move_song_slots(v_source, p_keep);
  perform private.move_song_repertoire(v_source, p_keep);
  perform private.finalize_song_merge(c.id, v_source, p_keep, v_snapshot);
  return p_keep;
end;
$$;
revoke all on function public.admin_merge_songs(uuid, uuid, text) from public, anon;
grant execute on function public.admin_merge_songs(uuid, uuid, text) to authenticated;
