alter table public.setlist_changes drop constraint setlist_changes_changed_field_check;
alter table public.setlist_changes add constraint setlist_changes_changed_field_check
  check (changed_field in ('song','singer','key','youtube_url','song_leader','order','service_date','setlist'));

create function private.shared_song_warning(
  p_list uuid, p_section text, p_position smallint, p_fields text[], p_confirmed boolean
) returns jsonb language plpgsql stable set search_path = '' as $$
declare v_field text; v_count integer;
begin
  if coalesce(p_confirmed, false) then return null; end if;
  foreach v_field in array p_fields loop
    select count(*) into v_count from public.setlist_changes
      where setlist_id = p_list and section = p_section and position = p_position
        and changed_field = v_field and changed_at >=
          (date_trunc('week', now() at time zone 'Asia/Manila') at time zone 'Asia/Manila');
    if v_count >= 3 then
      return jsonb_build_object('status','confirmation_required','count',v_count,'field',v_field);
    end if;
  end loop;
  return null;
end;
$$;
revoke all on function private.shared_song_warning(uuid, text, smallint, text[], boolean)
  from public, anon, authenticated;

create function private.record_shared_song_change(
  p_actor uuid, p_list uuid, p_item uuid, p_section text, p_position smallint,
  p_field text, p_previous text, p_next text
) returns void language sql set search_path = '' as $$
  insert into public.setlist_changes(setlist_id, setlist_item_id, change_kind, changed_field,
    previous_value, next_value, changed_by, section, position)
  select p_list, p_item, case when l.service_date < private.active_setlist_service_date(now())
    and (l.service_type = 'sunday_celebration' or l.service_date < private.active_setlist_service_date(now()) - 6)
    then 'correction' else 'planning' end, p_field, p_previous, p_next, p_actor, p_section, p_position
  from public.setlists l where l.id = p_list and p_previous is distinct from p_next;
$$;
revoke all on function private.record_shared_song_change(uuid, uuid, uuid, text, smallint, text, text, text)
  from public, anon, authenticated;
