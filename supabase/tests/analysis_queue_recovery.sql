-- Run only in a disposable database after migrations.
begin;
do $$
declare
  v_id uuid;
  claim public.analysis_queue_entries;
begin
  v_id := public.enqueue_analysis(null, repeat('c', 64), 'https://youtu.be/dQw4w9WgXcQ');
  select * into claim from public.claim_analysis();
  update public.analysis_queue_entries set provider_job_id = 'known-test-job',
    lease_until = now() - interval '1 second', next_check_at = null where analysis_queue_entries.id = v_id;
  select * into claim from public.claim_analysis();
  if claim.id <> v_id or claim.provider_job_id <> 'known-test-job' or claim.attempts <> 1 then
    raise exception 'Known job was not resumed';
  end if;
  perform public.update_analysis_claim(v_id, claim.lease_token, 'complete', null,
    '{"key":{"tonic":"C","mode":"Major"}}', null, null);
  v_id := public.enqueue_analysis(null, repeat('d', 64), 'https://youtu.be/abcdefghijk');
  select * into claim from public.claim_analysis();
  update public.analysis_queue_entries set lease_until = now() - interval '1 second'
    where analysis_queue_entries.id = v_id;
  perform public.claim_analysis();
  if not exists (select 1 from public.analysis_queue_entries as q
    where q.id = v_id and q.status = 'failed' and q.error->>'code' = 'SUBMISSION_UNCERTAIN') then
    raise exception 'Unconfirmed submission was not held for review';
  end if;
end;
$$;
rollback;
