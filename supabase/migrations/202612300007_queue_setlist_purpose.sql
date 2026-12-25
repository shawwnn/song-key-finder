alter table public.analysis_queue_entries
  add column purpose text not null default 'analysis' check (purpose in ('analysis', 'setlist'));

-- Keep the purpose after a setlist item is deleted and its foreign key becomes null.
update public.analysis_queue_entries set purpose = 'setlist' where setlist_item_id is not null;
