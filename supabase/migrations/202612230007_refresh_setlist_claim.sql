begin;

create function public.refresh_setlist_analysis_url()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_url text;
  v_key text;
begin
  if new.setlist_item_id is not null and old.status <> 'processing' and new.status = 'processing' then
    select youtube_url, service_key into v_url, v_key
      from public.setlist_items where id = new.setlist_item_id for update;
    new.url := case when v_key is null then coalesce(v_url, '') else '' end;
  end if;
  return new;
end;
$$;

create trigger refresh_setlist_analysis_url before update of status on public.analysis_queue_entries
  for each row execute function public.refresh_setlist_analysis_url();

revoke all on function public.refresh_setlist_analysis_url() from public, anon, authenticated;

commit;
