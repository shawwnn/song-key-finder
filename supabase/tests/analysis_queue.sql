-- Run after the queue migrations in a local test database.
begin;

do $$
declare
  v_id uuid;
  v_claim public.analysis_queue_entries;
  v_count integer;
begin
  if has_table_privilege('anon', 'public.analysis_queue_entries', 'select')
    or has_table_privilege('authenticated', 'public.analysis_queue_entries', 'select')
    or has_function_privilege('authenticated', 'public.claim_analysis()', 'execute') then
    raise exception 'Queue storage must be private';
  end if;

  for i in 1..10 loop
    v_id := public.enqueue_analysis(null, repeat('a', 64), 'https://youtu.be/dQw4w9WgXcQ');
    if v_id is null then raise exception 'Admission failed before capacity'; end if;
  end loop;
  if public.enqueue_analysis(null, repeat('b', 64), 'https://youtu.be/dQw4w9WgXcQ') is not null then
    raise exception 'Queue exceeded capacity';
  end if;

  select * into v_claim from public.claim_analysis();
  if v_claim.id is null or v_claim.attempts <> 1 then raise exception 'Claim failed'; end if;
  select count(*) into v_count from public.claim_analysis();
  if v_count <> 0 then raise exception 'Duplicate active claim'; end if;

  if not public.update_analysis_claim(v_claim.id, v_claim.lease_token, 'processing',
    'test-job', null, null, now() - interval '1 second') then
    raise exception 'Could not store provider job';
  end if;
  select * into v_claim from public.claim_analysis();
  if v_claim.provider_job_id <> 'test-job' then raise exception 'Polling claim lost job'; end if;
  if not public.update_analysis_claim(v_claim.id, v_claim.lease_token, 'complete',
    null, '{"key":{"tonic":"C","mode":"Major"}}', null, null) then
    raise exception 'Completion failed';
  end if;
  if public.update_analysis_claim(v_claim.id, v_claim.lease_token, 'failed', null, null, null, null) then
    raise exception 'Stale lease was accepted';
  end if;
  if public.enqueue_analysis(null, repeat('b', 64), 'https://youtu.be/dQw4w9WgXcQ') is null then
    raise exception 'Completion did not release capacity';
  end if;
end;
$$;

rollback;
