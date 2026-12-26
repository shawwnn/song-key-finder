begin;

create function private.community_require_independent_review(p_recording uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.community_is_reviewer() then raise exception 'Reviewer required' using errcode = '42501'; end if;
  if exists (
    select 1 from private.community_post_links l join public.song_posts p on p.id = l.post_id
    where l.recording_id = p_recording and p.poster_id = auth.uid()
  ) then raise exception 'Cannot review your own submission' using errcode = '42501'; end if;
end;
$$;
revoke all on function private.community_require_independent_review(uuid) from public, anon, authenticated;

create function private.community_complete_review(p_recording uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.community_require_independent_review(p_recording);
  insert into private.community_reviews(recording_id, reviewer_id, reviewed_at, displayed_key, displayed_mode)
  select id, auth.uid(), clock_timestamp(), displayed_key, displayed_mode
  from private.community_recordings where id = p_recording
  on conflict (recording_id, reviewer_id) do update set
    reviewed_at = excluded.reviewed_at, displayed_key = excluded.displayed_key,
    displayed_mode = excluded.displayed_mode;
end;
$$;
revoke all on function private.community_complete_review(uuid) from public, anon, authenticated;

commit;
