create function public.enqueue_setlist_comparison(p_user uuid, p_item uuid, p_url text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_list uuid;
  v_entry public.analysis_queue_entries;
  v_snapshot jsonb;
  v_id uuid;
begin
  perform pg_advisory_xact_lock(184712, 1);
  if not private.can_edit_setlist_comparison(p_user, p_item) then
    raise exception using errcode = '42501', message = 'Setlist access denied';
  end if;
  select * into v_entry from public.analysis_queue_entries where setlist_item_id = p_item
    and status in ('queued', 'processing', 'waiting_to_retry') for update;
  select setlist_id into v_list from public.setlist_items where id = p_item;
  perform private.lock_shared_song_setlist(p_user, v_list);
  perform 1 from public.setlist_items where id = p_item for update;
  if not private.can_edit_setlist_comparison(p_user, p_item) then
    raise exception using errcode = '42501', message = 'Setlist access denied';
  end if;
  v_snapshot := private.setlist_comparison_snapshot(p_item);
  if v_snapshot is null or p_url is null or v_snapshot->>'url' is distinct from p_url then
    raise exception using errcode = '22023', message = 'Setlist item changed';
  end if;
  if v_entry.id is not null then
    if v_entry.url is distinct from p_url then
      if v_entry.status = 'processing' then
        raise exception using errcode = '22023', message = 'Analysis in progress';
      end if;
      perform private.refresh_setlist_comparison(v_entry.id, p_user, p_url, v_snapshot);
    elsif v_entry.comparison_snapshot is null then
      update public.analysis_queue_entries set purpose = 'setlist', comparison_snapshot = v_snapshot,
        metadata_status = 'pending' where id = v_entry.id;
    end if;
    return v_entry.id;
  end if;
  select id into v_id from public.analysis_queue_entries where setlist_item_id = p_item
    and purpose = 'setlist' and comparison_snapshot->>'url' = p_url and status = 'complete'
    and completed_at > now() - interval '24 hours' order by completed_at desc limit 1;
  if v_id is not null then return v_id; end if;
  v_id := public.enqueue_analysis(p_user, null, p_url);
  if v_id is not null then
    update public.analysis_queue_entries set setlist_item_id = p_item, purpose = 'setlist',
      comparison_snapshot = v_snapshot, metadata_status = 'pending' where id = v_id;
  end if;
  return v_id;
end;
$$;
revoke all on function public.enqueue_setlist_comparison(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.enqueue_setlist_comparison(uuid, uuid, text) to service_role;
