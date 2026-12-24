begin;
create function private.community_log(p_recording uuid, p_action text, p_detail jsonb)
returns void language sql security definer set search_path = '' as $$
  with expired as (
    delete from private.community_audit where anonymized_at <= now() - interval '90 days'
  )
  insert into private.community_audit(recording_id, actor_id, action, detail)
  values (p_recording, auth.uid(), p_action, p_detail);
$$;
revoke all on function private.community_log(uuid, text, jsonb) from public, anon, authenticated;
commit;
