create function private.can_edit_setlist_comparison(p_user uuid, p_item uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (
    select 1 from public.setlist_items i join public.setlists l on l.id = i.setlist_id
    where i.id = p_item and l.deleted_at is null
      and public.can_edit_analysis_setlist(p_user, p_item)
      and case when l.service_type = 'sunday_celebration' then
        l.service_date = private.active_setlist_service_date(now())
        or (l.service_date < private.active_setlist_service_date(now()) and exists (
          select 1 from public.saved_song_admins a where a.user_id = p_user and a.revoked_at is null
        ))
      else l.service_date between private.active_setlist_service_date(now()) - 6
        and private.active_setlist_service_date(now()) or exists (
          select 1 from public.saved_song_admins a where a.user_id = p_user and a.revoked_at is null
        ) end
  );
$$;
revoke all on function private.can_edit_setlist_comparison(uuid, uuid) from public, anon, authenticated;
