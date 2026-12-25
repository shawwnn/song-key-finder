-- Run after migrations on an isolated database. Fixtures are rolled back.
begin;
do $$
declare
  team uuid;
  archived uuid;
  active uuid;
begin
  insert into public.setlist_teams(name) values ('Archived date test') returning id into team;
  insert into public.setlists(team_id, service_date, deleted_at)
    values (team, date '2026-12-31', now()) returning id into archived;
  insert into public.setlists(team_id, service_date)
    values (team, date '2026-12-31') returning id into active;
  if archived = active or not exists (select 1 from public.setlists where id = archived and deleted_at is not null) then
    raise exception 'Archived service was not preserved';
  end if;
  begin
    insert into public.setlists(team_id, service_date) values (team, date '2026-12-31');
    raise exception 'Duplicate active service was allowed';
  exception when unique_violation then null;
  end;
end;
$$;
rollback;
