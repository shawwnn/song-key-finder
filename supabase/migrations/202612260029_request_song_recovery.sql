create function public.admin_request_song_recovery(p_audit uuid, p_note text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare a public.song_duplicate_audit; v_id uuid;
begin
  perform private.require_song_admin();
  if char_length(coalesce(p_note, '')) > 1000 then raise exception 'Recovery note too long'; end if;
  select * into a from public.song_duplicate_audit where id = p_audit and action = 'merged' for update;
  if not found then raise exception 'Merge audit not found'; end if;
  select id into v_id from public.song_duplicate_audit
    where action = 'recovery_requested' and snapshot->>'merge_audit_id' = p_audit::text;
  if found then return v_id; end if;
  insert into public.song_duplicate_audit(concern_id, action, actor_id, snapshot)
    values (a.concern_id, 'recovery_requested', auth.uid(),
      jsonb_build_object('merge_audit_id', p_audit, 'note', nullif(btrim(p_note), '')))
    returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.admin_request_song_recovery(uuid, text) from public, anon;
grant execute on function public.admin_request_song_recovery(uuid, text) to authenticated;
