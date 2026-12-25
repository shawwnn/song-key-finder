-- Requires fixture.sql in the same disposable transaction.
do $$
declare
  v_id uuid;
begin
  v_id := private.resolve_setlist_song(null, ' audit  song ', false);
  if v_id <> pg_temp.audit_id(8) then raise exception 'Existing song not reused'; end if;
  perform private.resolve_setlist_song(null, 'Audit Song', true);
  begin
    perform private.resolve_setlist_song(null, 'Audit Song', false);
    raise exception 'Ambiguous title selected automatically';
  exception when raise_exception then
    if sqlerrm <> 'AMBIGUOUS_SONG' then raise; end if;
  end;
end;
$$;
