begin;

create function public.update_analysis_claim(
  p_id uuid, p_lease uuid, p_status text, p_job text, p_result jsonb, p_error jsonb, p_next timestamptz
) returns boolean
language plpgsql
set search_path = ''
as $$
begin
  if p_status not in ('processing', 'waiting_to_retry', 'complete', 'failed') then
    raise exception 'Invalid queue transition';
  end if;

  update public.analysis_queue_entries set
    status = p_status,
    provider_job_id = case when p_status = 'processing' then coalesce(p_job, provider_job_id) else null end,
    result = case when p_status = 'complete' then p_result else null end,
    error = p_error,
    next_check_at = case when p_status = 'processing' then p_next else null end,
    retry_at = case when p_status = 'waiting_to_retry' then p_next else null end,
    completed_at = case when p_status in ('complete', 'failed') then now() else null end,
    lease_token = null, lease_until = null
  where id = p_id and lease_token = p_lease and lease_until > now() and status = 'processing'
    and (p_status <> 'waiting_to_retry' or attempts < 2)
    and (p_status <> 'processing' or coalesce(p_job, provider_job_id) is not null)
    and (p_status <> 'complete' or p_result is not null)
    and (p_status not in ('processing', 'waiting_to_retry') or p_next is not null);

  return found;
end;
$$;

revoke all on function public.update_analysis_claim(uuid, uuid, text, text, jsonb, jsonb, timestamptz)
  from public, anon, authenticated;
grant execute on function public.update_analysis_claim(uuid, uuid, text, text, jsonb, jsonb, timestamptz)
  to service_role;

commit;
