-- Requires fixture.sql in the same disposable transaction.
set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);

do $$
begin
  begin
    insert into public.setlist_changes(setlist_id, setlist_item_id, change_kind, changed_field, changed_by)
      values (pg_temp.audit_id(6), pg_temp.audit_id(9), 'planning', 'song', pg_temp.audit_id(1));
    raise exception 'Direct audit insert was allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.setlist_changes(setlist_id, setlist_item_id, change_kind, changed_field, changed_by)
      values (pg_temp.audit_id(6), pg_temp.audit_id(10), 'planning', 'song', pg_temp.audit_id(1));
    raise exception 'Cross-setlist audit reference was allowed';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

update public.setlists set praise_leader_member_id = pg_temp.audit_id(11) where id = pg_temp.audit_id(6);

do $$
begin
  begin
    update public.setlists set worship_leader_member_id = pg_temp.audit_id(12) where id = pg_temp.audit_id(6);
    raise exception 'Foreign roster assignment was allowed';
  exception when raise_exception then
    if sqlerrm <> 'Leader must belong to the setlist team' then raise; end if;
  end;
  begin
    update public.setlist_roster_members set team_id = pg_temp.audit_id(5) where id = pg_temp.audit_id(11);
    raise exception 'Referenced roster move was allowed';
  exception when raise_exception then
    if sqlerrm not in ('Cannot move a roster member referenced by another team',
      'Cannot move a Song Leader referenced by another team') then raise; end if;
  end;
end;
$$;
