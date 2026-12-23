create function private.refresh_setlist_comparison(
  p_id uuid, p_user uuid, p_url text, p_snapshot jsonb
) returns void language sql set search_path = '' as $$
  update public.analysis_queue_entries set
    owner_user_id = p_user, url = p_url, comparison_snapshot = p_snapshot,
    purpose = 'setlist', metadata_status = 'pending', source_metadata = null,
    status = 'queued', attempts = 0, created_at = now(), started_at = null,
    provider_job_id = null, retry_at = null, next_check_at = null,
    lease_token = null, lease_until = null, result = null, error = null
  where id = p_id and status in ('queued', 'waiting_to_retry');
$$;
revoke all on function private.refresh_setlist_comparison(uuid, uuid, text, jsonb) from public, anon, authenticated;
