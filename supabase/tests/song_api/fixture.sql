-- Append to song_audit/fixture.sql in the same transaction. No passwords or sign-ins are created.
update auth.users set instance_id='00000000-0000-0000-0000-000000000000', aud='authenticated', role='authenticated',
  confirmation_token='', recovery_token='', email_change_token_new='', email_change='', is_super_admin=false,
  raw_app_meta_data='{}', raw_user_meta_data='{}', created_at=now(), updated_at=now();
update public.setlists set service_date = private.active_setlist_service_date(now()) where id = pg_temp.audit_id(6);
insert into public.setlist_roster_members(id, team_id, display_name)
  values (pg_temp.audit_id(14), pg_temp.audit_id(4), 'Singer C');
insert into public.songs(id, title) values (pg_temp.audit_id(40), 'Audit Song');
insert into public.setlists(id, team_id, service_date, praise_leader_member_id)
  values (pg_temp.audit_id(42), pg_temp.audit_id(4), current_date - 1, pg_temp.audit_id(11));
insert into public.setlist_items(id, setlist_id, section, position, song_id, service_key,
  youtube_url, entered_by, song_leader_member_id, song_leader_source)
  values (pg_temp.audit_id(43), pg_temp.audit_id(42), 'praise', 1, pg_temp.audit_id(40), 'G',
    'https://youtu.be/abcdefghijk', pg_temp.audit_id(1), pg_temp.audit_id(14), 'manual');
commit;
