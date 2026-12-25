begin;

alter table public.analysis_queue_entries
  add column setlist_item_id uuid references public.setlist_items(id) on delete set null;

alter table public.setlist_items
  add column key_is_estimated boolean not null default false;

create index analysis_queue_setlist_idx on public.analysis_queue_entries (setlist_item_id, created_at desc)
  where setlist_item_id is not null;

create unique index analysis_queue_active_setlist_idx on public.analysis_queue_entries (setlist_item_id)
  where setlist_item_id is not null and status in ('queued', 'processing', 'waiting_to_retry');

commit;
