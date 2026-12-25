create function private.mark_setlist_queue_purpose() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.setlist_item_id is not null then new.purpose := 'setlist'; end if;
  if tg_op = 'UPDATE' and old.purpose = 'setlist' then new.purpose := 'setlist'; end if;
  return new;
end;
$$;
create trigger mark_setlist_queue_purpose before insert or update of setlist_item_id, purpose
  on public.analysis_queue_entries for each row execute function private.mark_setlist_queue_purpose();
revoke all on function private.mark_setlist_queue_purpose() from public, anon, authenticated;
