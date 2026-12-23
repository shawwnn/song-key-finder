begin;

create function public.enqueue_analysis(p_owner uuid, p_guest_hash text, p_url text)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if (p_owner is null) = (p_guest_hash is null)
    or (p_guest_hash is not null and p_guest_hash !~ '^[a-f0-9]{64}$')
    or p_url is null or length(p_url) > 2048 then
    raise exception 'Invalid queue entry';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(184712, 1);
  if (select count(*) from public.analysis_queue_entries
      where status in ('queued', 'processing', 'waiting_to_retry')) >= 10 then
    return null;
  end if;

  insert into public.analysis_queue_entries (owner_user_id, guest_hash, url)
    values (p_owner, p_guest_hash, p_url) returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.enqueue_analysis(uuid, text, text) from public, anon, authenticated;
grant execute on function public.enqueue_analysis(uuid, text, text) to service_role;

commit;
