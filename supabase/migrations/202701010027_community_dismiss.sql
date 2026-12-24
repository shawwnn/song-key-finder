begin;
create function public.dismiss_community_suggestion(p_post uuid, p_suggestion uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare recording uuid; chosen private.community_suggestions;
begin
  if not private.is_saved_song_admin() then raise exception 'Admin required' using errcode = '42501'; end if;
  recording := private.community_ensure_recording(p_post);
  perform 1 from private.community_recordings where id = recording for update;
  update private.community_suggestions set dismissed = true
    where id = p_suggestion and recording_id = recording returning * into chosen;
  if not found then raise exception 'Suggestion unavailable' using errcode = '22023'; end if;
  delete from private.community_confirmations where recording_id = recording and suggestion_id = p_suggestion;
  update private.community_recordings set admin_override = false where id = recording
    and displayed_key = chosen.tonic and displayed_mode = chosen.mode;
  perform private.community_recalculate(recording);
  perform private.community_log(recording, 'dismiss', jsonb_build_object('suggestion', p_suggestion));
end;
$$;
revoke all on function public.dismiss_community_suggestion(uuid, uuid) from public, anon;
grant execute on function public.dismiss_community_suggestion(uuid, uuid) to authenticated;
commit;
