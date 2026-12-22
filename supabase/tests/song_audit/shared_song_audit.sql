select private.record_shared_song_change(pg_temp.audit_id(1), pg_temp.audit_id(6), null,
  'praise', 1::smallint, 'song_leader', 'A', 'B');
do $$
begin
  if not exists (select 1 from public.setlist_changes where setlist_id = pg_temp.audit_id(6)
    and changed_field = 'song_leader' and previous_value = 'A' and next_value = 'B') then
    raise exception 'Leader change was not recorded';
  end if;
  if private.shared_song_warning(pg_temp.audit_id(6), 'praise', 1::smallint, array['song_leader'], false)
    is not null then raise exception 'Unexpected warning'; end if;
end;
$$;
