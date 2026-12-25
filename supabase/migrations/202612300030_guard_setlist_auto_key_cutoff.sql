begin;

create or replace function private.can_edit_setlist_comparison(p_user uuid, p_item uuid)
returns boolean language sql stable set search_path = '' as $$
  select exists (
    select 1 from public.setlist_items i join public.setlists l on l.id = i.setlist_id
    where i.id = p_item and l.deleted_at is null
      and public.can_edit_analysis_setlist(p_user, p_item)
      and (private.setlist_week_open(l.service_date, now()) or exists (
        select 1 from public.saved_song_admins a
        where a.user_id = p_user and a.revoked_at is null
      ))
  );
$$;

commit;
