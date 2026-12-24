begin;
create function public.withdraw_community_key(p_post uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare recording uuid;
begin
  if not private.community_is_reviewer() then raise exception 'Reviewer required' using errcode = '42501'; end if;
  recording := private.community_ensure_recording(p_post);
  perform 1 from private.community_recordings where id = recording for update;
  delete from private.community_confirmations where recording_id = recording and reviewer_id = auth.uid();
  if found then
    perform private.community_recalculate(recording);
    perform private.community_log(recording, 'withdraw', '{}');
  end if;
end;
$$;
revoke all on function public.withdraw_community_key(uuid) from public, anon;
grant execute on function public.withdraw_community_key(uuid) to authenticated;
commit;
