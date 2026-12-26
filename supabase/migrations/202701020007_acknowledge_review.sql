begin;

create function public.acknowledge_community_review(p_post uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare recording uuid;
begin
  perform 1 from private.community_reviewers where user_id = auth.uid() for share;
  recording := private.community_ensure_recording(p_post);
  perform 1 from private.community_recordings where id = recording for update;
  perform private.community_require_independent_review(recording);
  if not exists (select 1 from private.community_suggestions
    where recording_id = recording and author_id = auth.uid() and not dismissed) then
    raise exception 'Own suggestion required' using errcode = '22023';
  end if;
  perform private.community_complete_review(recording);
  perform private.community_log(recording, 'acknowledge', '{}');
end;
$$;
revoke all on function public.acknowledge_community_review(uuid) from public, anon;
grant execute on function public.acknowledge_community_review(uuid) to authenticated;

commit;
