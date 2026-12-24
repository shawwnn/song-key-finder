begin;
create function public.override_community_key(p_post uuid, p_suggestion uuid, p_clear boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare recording uuid; chosen private.community_suggestions;
begin
  if not private.is_saved_song_admin() then raise exception 'Admin required' using errcode = '42501'; end if;
  recording := private.community_ensure_recording(p_post);
  perform 1 from private.community_recordings where id = recording for update;
  if p_clear then
    update private.community_recordings set admin_override = false where id = recording;
    perform private.community_recalculate(recording);
  else
    if p_suggestion is null then
      select s.id into p_suggestion from private.community_suggestions s
      join private.community_recordings r on r.id = s.recording_id
      where r.id = recording and s.tonic = r.original_key and s.mode = r.original_mode;
    end if;
    select * into chosen from private.community_suggestions
    where id = p_suggestion and recording_id = recording and not dismissed;
    if not found then raise exception 'Suggestion unavailable' using errcode = '22023'; end if;
    update private.community_recordings set admin_override = true, displayed_key = chosen.tonic,
      displayed_mode = chosen.mode where id = recording;
  end if;
  perform private.community_log(recording, 'override', jsonb_build_object('suggestion', p_suggestion));
end;
$$;
revoke all on function public.override_community_key(uuid, uuid, boolean) from public, anon;
grant execute on function public.override_community_key(uuid, uuid, boolean) to authenticated;
commit;
