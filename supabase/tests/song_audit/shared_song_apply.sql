do $$
declare v_item public.setlist_items; v_version public.song_versions; v_id uuid;
begin
  v_version := private.resolve_shared_song_version(jsonb_build_object(
    'title', 'New audit song', 'key', 'G', 'createNew', true));
  v_id := private.apply_shared_song_version(pg_temp.audit_id(1), pg_temp.audit_id(6),
    'worship', 1::smallint, v_item, v_version, 'manual', pg_temp.audit_id(11));
  if not exists (select 1 from public.setlist_items where id = v_id and song_leader_member_id = pg_temp.audit_id(11))
    then raise exception 'Leader was not saved'; end if;
  if not exists (select 1 from public.setlist_changes where setlist_item_id = v_id and changed_field = 'song')
    then raise exception 'Song was not audited'; end if;
end;
$$;
