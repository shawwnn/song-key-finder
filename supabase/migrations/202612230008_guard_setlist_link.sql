begin;

create function public.guard_setlist_analysis_edits()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.youtube_url is distinct from old.youtube_url and exists (
    select 1 from public.analysis_queue_entries where setlist_item_id = old.id and status = 'processing'
  ) then
    raise exception 'The link is locked while analysis is processing' using errcode = '55000';
  end if;
  if new.service_key is distinct from old.service_key
    and (old.service_key is not null or not new.key_is_estimated) then
    new.key_is_estimated := false;
  end if;
  return new;
end;
$$;

create trigger guard_setlist_analysis_edits before update on public.setlist_items
  for each row execute function public.guard_setlist_analysis_edits();

revoke all on function public.guard_setlist_analysis_edits() from public, anon, authenticated;

commit;
