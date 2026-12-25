create or replace function private.refresh_setlist_comparison(
  p_id uuid, p_user uuid, p_url text, p_snapshot jsonb
) returns void language plpgsql set search_path = '' as $$
begin
  if exists (select 1 from public.analysis_queue_entries where id = p_id and status <> 'queued') then
    raise exception using errcode = '22023', message = 'Analysis in progress';
  end if;
  update public.analysis_queue_entries set
    owner_user_id = p_user, url = p_url, comparison_snapshot = p_snapshot,
    purpose = 'setlist', metadata_status = 'pending', source_metadata = null,
    status = 'queued', attempts = 0, created_at = now(), started_at = null,
    provider_job_id = null, retry_at = null, next_check_at = null,
    lease_token = null, lease_until = null, result = null, error = null
  where id = p_id and status = 'queued';
end;
$$;
