create function public.store_setlist_analysis_metadata(p_id uuid, p_lease uuid, p_metadata jsonb)
returns boolean language plpgsql set search_path = '' as $$
begin
  if p_metadata is not null and (
    jsonb_typeof(p_metadata->'title') is distinct from 'string'
    or char_length(btrim(p_metadata->>'title')) not between 1 and 500
    or (p_metadata->>'author' is not null and char_length(p_metadata->>'author') > 200)
  ) then raise exception using errcode = '22023', message = 'Invalid metadata'; end if;
  update public.analysis_queue_entries set
    metadata_status = case when p_metadata is null then 'unavailable' else 'available' end,
    source_metadata = case when p_metadata is null then null else jsonb_build_object(
      'title', btrim(p_metadata->>'title'), 'author', p_metadata->>'author') end
  where id = p_id and lease_token = p_lease and lease_until > now()
    and status = 'processing' and purpose = 'setlist' and comparison_snapshot is not null
    and metadata_status = 'pending';
  return found;
end;
$$;
revoke all on function public.store_setlist_analysis_metadata(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.store_setlist_analysis_metadata(uuid, uuid, jsonb) to service_role;
