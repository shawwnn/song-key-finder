update public.setlist_items set song_leader_member_id = pg_temp.audit_id(11), song_leader_source = 'manual'
  where id = pg_temp.audit_id(9);
do $$ begin
  begin
    update public.setlist_items set song_leader_member_id = pg_temp.audit_id(12) where id = pg_temp.audit_id(9);
    raise exception 'Cross-team leader accepted';
  exception when raise_exception then
    if sqlerrm <> 'Song Leader must belong to the setlist team' then raise; end if;
  end;
  begin
    update public.setlist_roster_members set team_id = pg_temp.audit_id(5) where id = pg_temp.audit_id(11);
    raise exception 'Referenced roster moved';
  exception when raise_exception then
    if sqlerrm <> 'Cannot move a Song Leader referenced by another team' then raise; end if;
  end;
end; $$;
insert into public.setlist_teams(id, name) values (pg_temp.audit_id(13), 'Third team');
do $$ begin
  begin
    update public.setlists set team_id = pg_temp.audit_id(13) where id = pg_temp.audit_id(6);
    raise exception 'Referenced setlist moved';
  exception when raise_exception then
    if sqlerrm <> 'Setlist team conflicts with Song Leader' then raise; end if;
  end;
end; $$;
