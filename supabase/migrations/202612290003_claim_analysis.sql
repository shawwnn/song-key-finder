begin;

create function public.claim_analysis()
returns setof public.analysis_queue_entries
language plpgsql
set search_path = ''
as $$
declare
  v_entry public.analysis_queue_entries;
begin
  perform pg_catalog.pg_advisory_xact_lock(184712, 1);
  select * into v_entry from public.analysis_queue_entries
    where status = 'processing' limit 1 for update;

  if found then
    if v_entry.lease_until > now() or v_entry.next_check_at > now() then
      return;
    end if;
    if v_entry.provider_job_id is null then
      update public.analysis_queue_entries set status = 'failed', completed_at = now(),
        error = '{"code":"SUBMISSION_UNCERTAIN","message":"The submission could not be confirmed."}'::jsonb,
        lease_token = null, lease_until = null where id = v_entry.id;
      return;
    end if;
  else
    select * into v_entry from public.analysis_queue_entries
      where status = 'queued' or (status = 'waiting_to_retry' and retry_at <= now())
      order by case when status = 'queued' then 0 else 1 end, created_at, id
      limit 1 for update;
    if not found then return; end if;
  end if;

  update public.analysis_queue_entries set status = 'processing',
    attempts = case when v_entry.status = 'processing' then attempts else attempts + 1 end,
    started_at = coalesce(started_at, now()), lease_token = gen_random_uuid(),
    lease_until = now() + interval '90 seconds', next_check_at = null
    where id = v_entry.id returning * into v_entry;
  return next v_entry;
end;
$$;

revoke all on function public.claim_analysis() from public, anon, authenticated;
grant execute on function public.claim_analysis() to service_role;

commit;
