begin;
create function public.mark_community_key_changes(p_post uuid, p_changes boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare recording uuid;
begin
  if not private.community_is_reviewer() then raise exception 'Reviewer required' using errcode = '42501'; end if;
  if p_changes is null then raise exception 'Value required' using errcode = '22023'; end if;
  recording := private.community_ensure_recording(p_post);
  update private.community_recordings set key_changes = p_changes where id = recording;
  perform private.community_log(recording, 'key_changes', jsonb_build_object('changes', p_changes));
end;
$$;
revoke all on function public.mark_community_key_changes(uuid, boolean) from public, anon;
grant execute on function public.mark_community_key_changes(uuid, boolean) to authenticated;
commit;
