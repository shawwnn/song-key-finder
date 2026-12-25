begin;
create function private.community_recalculate(p_recording uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare winner record;
begin
  perform 1 from private.community_recordings where id = p_recording for update;
  if not found then raise exception 'Recording not found'; end if;
  if (select admin_override from private.community_recordings where id = p_recording) then return; end if;
  select s.tonic, s.mode into winner
  from private.community_suggestions s
  join private.community_confirmations c on c.suggestion_id = s.id
  join private.community_reviewers g on g.user_id = c.reviewer_id and g.active
  join private.community_recordings r on r.id = s.recording_id
  where s.recording_id = p_recording and not s.dismissed
  group by s.id, s.tonic, s.mode, s.created_at, r.displayed_key, r.displayed_mode
  order by count(*) desc, (s.tonic = r.displayed_key and s.mode = r.displayed_mode) desc,
    s.created_at, s.id limit 1;
  if found then
    update private.community_recordings set displayed_key = winner.tonic, displayed_mode = winner.mode
    where id = p_recording;
  else
    update private.community_recordings set displayed_key = original_key, displayed_mode = original_mode
    where id = p_recording;
  end if;
end;
$$;
revoke all on function private.community_recalculate(uuid) from public, anon, authenticated;
commit;
