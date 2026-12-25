create function public.read_setlist_comparison(p_user uuid, p_item uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_entry public.analysis_queue_entries;
  v_current jsonb;
begin
  if not private.can_edit_setlist_comparison(p_user, p_item) then
    raise exception using errcode = '42501', message = 'Setlist access denied';
  end if;
  v_current := private.setlist_comparison_snapshot(p_item);
  select * into v_entry from public.analysis_queue_entries
  where setlist_item_id = p_item and purpose = 'setlist' and comparison_snapshot is not null
    and url = v_current->>'url'
    and (completed_at is null or completed_at > now() - interval '24 hours')
  order by created_at desc, id desc limit 1;
  if not found then return null; end if;
  return jsonb_build_object('entry', to_jsonb(v_entry), 'current', v_current);
end;
$$;
revoke all on function public.read_setlist_comparison(uuid, uuid) from public, anon, authenticated;
grant execute on function public.read_setlist_comparison(uuid, uuid) to service_role;
