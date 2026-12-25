-- Run only in a disposable database with all migrations applied.
-- Keep this transaction open through the checks, then roll it back.
begin;

create function pg_temp.audit_id(n integer) returns uuid
language sql immutable as $$
  select ('00000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid;
$$;

insert into auth.users(id) values (pg_temp.audit_id(1)), (pg_temp.audit_id(2)), (pg_temp.audit_id(3));
insert into public.saved_song_admins(user_id, role) values (pg_temp.audit_id(3), 'admin');
insert into public.setlist_teams(id, name) values
  (pg_temp.audit_id(4), 'Audit A'), (pg_temp.audit_id(5), 'Audit B');
insert into public.setlist_team_members(team_id, user_id) values
  (pg_temp.audit_id(4), pg_temp.audit_id(1)), (pg_temp.audit_id(5), pg_temp.audit_id(2));
insert into public.setlists(id, team_id, service_date) values
  (pg_temp.audit_id(6), pg_temp.audit_id(4), current_date),
  (pg_temp.audit_id(7), pg_temp.audit_id(5), current_date);
insert into public.songs(id, title) values (pg_temp.audit_id(8), 'Audit Song');
insert into public.setlist_items(id, setlist_id, section, position, song_id, entered_by) values
  (pg_temp.audit_id(9), pg_temp.audit_id(6), 'praise', 1, pg_temp.audit_id(8), pg_temp.audit_id(1)),
  (pg_temp.audit_id(10), pg_temp.audit_id(7), 'praise', 1, pg_temp.audit_id(8), pg_temp.audit_id(2));
insert into public.setlist_roster_members(id, team_id, display_name) values
  (pg_temp.audit_id(11), pg_temp.audit_id(4), 'Singer A'),
  (pg_temp.audit_id(12), pg_temp.audit_id(5), 'Singer B');
