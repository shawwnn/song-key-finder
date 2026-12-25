alter table public.analysis_queue_entries
  add column source_metadata jsonb,
  add column metadata_status text check (metadata_status in ('pending', 'available', 'unavailable')),
  add constraint queue_metadata_consistent check (
    (metadata_status is not distinct from 'available') = (source_metadata is not null)
    and (source_metadata is null or jsonb_typeof(source_metadata) = 'object')
  );
