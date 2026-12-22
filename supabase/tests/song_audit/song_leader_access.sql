set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(2)::text, true);
do $$ begin
  begin
    update public.setlist_items set song_leader_member_id = pg_temp.audit_id(12) where id = pg_temp.audit_id(9);
    raise exception 'Direct leader write accepted';
  exception when insufficient_privilege then null;
  end;
end; $$;
reset role;
