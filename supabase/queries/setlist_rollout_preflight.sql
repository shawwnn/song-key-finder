-- Read-only checks for the shared setlist rollout.
-- Run against the target database before applying the new migrations.
with local_clock as (
  select (now() at time zone 'Asia/Manila')::date as local_day,
    (now() at time zone 'Asia/Manila')::time as local_time
), active_week as (
  select local_day + ((7 - extract(dow from local_day)::integer) % 7)
    + case when extract(dow from local_day) = 0 and local_time >= time '23:00'
      then 7 else 0 end as service_date
  from local_clock
), duplicate_dates as (
  select team_id, service_date
  from public.setlists
  group by team_id, service_date
  having count(*) > 1
)
select
  (select count(*) from public.setlist_teams) as team_count,
  (select count(*) from duplicate_dates) as duplicate_team_date_groups,
  (select service_date from active_week) as active_service_date,
  (select count(*) from public.setlists
    where service_date = (select service_date from active_week)
      and to_jsonb(setlists)->>'deleted_at' is not null) as deleted_active_week_count;
