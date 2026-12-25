begin;
create function public.confirm_community_key(p_post uuid, p_suggestion uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare recording uuid; author uuid;
begin
  perform 1 from private.community_reviewers where user_id = auth.uid() for share;
  if not private.community_is_reviewer() then raise exception 'Reviewer required' using errcode = '42501'; end if;
  recording := private.community_ensure_recording(p_post);
  perform 1 from private.community_recordings where id = recording for update;
  if p_suggestion is null then
    select s.id into p_suggestion from private.community_suggestions s
    join private.community_recordings r on r.id = s.recording_id
    where r.id = recording and s.tonic = r.original_key and s.mode = r.original_mode;
  end if;
  select author_id into author from private.community_suggestions
  where id = p_suggestion and recording_id = recording and not dismissed;
  if not found then raise exception 'Suggestion unavailable' using errcode = '22023'; end if;
  if author = auth.uid() then raise exception 'Cannot confirm your correction' using errcode = '42501'; end if;
  insert into private.community_confirmations(recording_id, reviewer_id, suggestion_id)
  values (recording, auth.uid(), p_suggestion)
  on conflict (recording_id, reviewer_id) do update
    set suggestion_id = excluded.suggestion_id, confirmed_at = now();
  perform private.community_recalculate(recording);
  perform private.community_log(recording, 'confirm', jsonb_build_object('suggestion', p_suggestion));
end;
$$;
revoke all on function public.confirm_community_key(uuid, uuid) from public, anon;
grant execute on function public.confirm_community_key(uuid, uuid) to authenticated;
commit;
