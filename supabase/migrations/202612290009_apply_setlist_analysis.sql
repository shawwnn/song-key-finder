begin;

create function public.apply_setlist_analysis_key()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_tonic text := new.result -> 'key' ->> 'tonic';
  v_mode text := new.result -> 'key' ->> 'mode';
begin
  if new.setlist_item_id is null or new.status <> 'complete' or old.status = 'complete' then return new; end if;
  if v_tonic is null or v_tonic !~ '^[A-G](#|b)?$' or v_mode is null or v_mode not in ('Major', 'Minor') then
    return new;
  end if;
  if not public.can_edit_analysis_setlist(new.owner_user_id, new.setlist_item_id) then return new; end if;
  update public.setlist_items set service_key = v_tonic || ' ' || v_mode, key_is_estimated = true
    where id = new.setlist_item_id and youtube_url = new.url and service_key is null;
  return new;
end;
$$;

create trigger apply_setlist_analysis_key after update of status on public.analysis_queue_entries
  for each row execute function public.apply_setlist_analysis_key();

revoke all on function public.apply_setlist_analysis_key() from public, anon, authenticated;

commit;
