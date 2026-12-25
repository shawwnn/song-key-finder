insert into public.setlist_roster_members(id, team_id, display_name)
  values (pg_temp.audit_id(14), pg_temp.audit_id(4), 'Singer C');
update public.setlists set praise_leader_member_id = pg_temp.audit_id(11) where id = pg_temp.audit_id(6);
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
select public.update_setlist_song_leader(pg_temp.audit_id(6), pg_temp.audit_id(9), 'manual', pg_temp.audit_id(14));
update public.setlists set praise_leader_member_id = null where id = pg_temp.audit_id(6);
do $$ begin
  if not exists (select 1 from public.setlist_items where id = pg_temp.audit_id(9)
      and song_leader_source = 'manual' and song_leader_member_id = pg_temp.audit_id(14))
    then raise exception 'Manual selection overwritten'; end if;
  if (select count(*) from public.song_versions where song_id = pg_temp.audit_id(8)) <> 1 then
    raise exception 'Leader edit changed song versions';
  end if;
end; $$;
