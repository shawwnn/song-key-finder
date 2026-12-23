alter table public.analysis_queue_entries
  add column comparison_snapshot jsonb
  check (comparison_snapshot is null or jsonb_typeof(comparison_snapshot) = 'object');
