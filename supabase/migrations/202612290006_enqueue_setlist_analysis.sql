begin;

create function public.can_edit_analysis_setlist(p_user uuid, p_item uuid)
returns boolean language sql stable set search_path = '' as $$
  select exists (
    select 1 from public.setlist_items i join public.setlists s on s.id = i.setlist_id
    where i.id = p_item and (
      exists (select 1 from public.setlist_team_members m where m.team_id = s.team_id and m.user_id = p_user)
      or exists (select 1 from public.saved_song_admins a where a.user_id = p_user and a.revoked_at is null)
    )
  );
$$;

create function public.enqueue_setlist_analysis(p_user uuid, p_item uuid, p_url text)
returns uuid language plpgsql set search_path = '' as $$
declare
  v_item public.setlist_items;
  v_id uuid;
begin
  perform pg_catalog.pg_advisory_xact_lock(184712, 1);
  if not public.can_edit_analysis_setlist(p_user, p_item) then
    raise exception 'Setlist access denied' using errcode = '42501';
  end if;
  select * into v_item from public.setlist_items where id = p_item for update;
  if not found or v_item.youtube_url is distinct from p_url or v_item.service_key is not null then
    raise exception 'Setlist item changed' using errcode = '22023';
  end if;
  select id into v_id from public.analysis_queue_entries
    where setlist_item_id = p_item and status in ('queued', 'processing', 'waiting_to_retry');
  if found then return v_id; end if;
  v_id := public.enqueue_analysis(p_user, null, p_url);
  if v_id is not null then
    update public.analysis_queue_entries set setlist_item_id = p_item where id = v_id;
  end if;
  return v_id;
end;
$$;

revoke all on function public.can_edit_analysis_setlist(uuid, uuid) from public, anon, authenticated;
revoke all on function public.enqueue_setlist_analysis(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.can_edit_analysis_setlist(uuid, uuid) to service_role;
grant execute on function public.enqueue_setlist_analysis(uuid, uuid, text) to service_role;

commit;
