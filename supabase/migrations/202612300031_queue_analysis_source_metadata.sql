begin;

create function public.enqueue_analysis_with_metadata(
  p_owner uuid, p_guest_hash text, p_url text, p_metadata jsonb
) returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if p_metadata is not null and (
    jsonb_typeof(p_metadata) is distinct from 'object'
    or jsonb_typeof(p_metadata->'title') is distinct from 'string'
    or char_length(btrim(p_metadata->>'title')) not between 1 and 500
    or (p_metadata ? 'author' and p_metadata->'author' <> 'null'::jsonb
      and jsonb_typeof(p_metadata->'author') is distinct from 'string')
    or char_length(coalesce(p_metadata->>'author', '')) > 200
  ) then
    raise exception using errcode = '22023', message = 'Invalid video metadata';
  end if;

  v_id := public.enqueue_analysis(p_owner, p_guest_hash, p_url);
  if v_id is null then return null; end if;

  update public.analysis_queue_entries set
    metadata_status = case when p_metadata is null then 'unavailable' else 'available' end,
    source_metadata = case when p_metadata is null then null else jsonb_build_object(
      'title', btrim(p_metadata->>'title'),
      'author', nullif(btrim(p_metadata->>'author'), '')
    ) end
  where id = v_id and purpose = 'analysis';
  if not found then raise exception 'Unable to store video metadata'; end if;
  return v_id;
end;
$$;

revoke all on function public.enqueue_analysis_with_metadata(uuid, text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.enqueue_analysis_with_metadata(uuid, text, text, jsonb)
  to service_role;

commit;
