begin;
create function public.suggest_community_key(p_post uuid, p_key text, p_mode text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare recording uuid; suggestion uuid; v_tonic private.community_tonic;
begin
  recording := private.community_ensure_recording(p_post);
  perform 1 from private.community_recordings where id = recording for update;
  v_tonic := private.community_tonic(p_key);
  if v_tonic is null or p_mode is null then raise exception 'Key required' using errcode = '22023'; end if;
  insert into private.community_suggestions(recording_id, tonic, mode, author_id)
  values (recording, v_tonic, p_mode, auth.uid())
  on conflict (recording_id, tonic, mode) do nothing returning id into suggestion;
  if suggestion is null then
    select id into suggestion from private.community_suggestions
    where recording_id = recording and community_suggestions.tonic = v_tonic and mode = p_mode and not dismissed;
    if suggestion is null then raise exception 'Suggestion dismissed' using errcode = '22023'; end if;
  else
    perform private.community_log(recording, 'suggest', jsonb_build_object('key', v_tonic, 'mode', p_mode));
  end if;
  return suggestion;
end;
$$;
revoke all on function public.suggest_community_key(uuid, text, text) from public, anon;
grant execute on function public.suggest_community_key(uuid, text, text) to authenticated;
commit;
