begin;

create or replace function private.setlist_week_open(p_date date, p_now timestamptz)
returns boolean language sql stable set search_path = '' as $$
  select date_trunc('week', p_date::timestamp)::date >=
    date_trunc('week', p_now at time zone 'Asia/Manila')::date
    and (date_trunc('week', p_date::timestamp)::date >
      date_trunc('week', p_now at time zone 'Asia/Manila')::date
      or (p_now at time zone 'Asia/Manila') <
        date_trunc('week', p_date::timestamp)::date + 6 + time '23:00');
$$;

create or replace function private.lock_editable_setlist(p_setlist uuid)
returns void language plpgsql set search_path = '' as $$
declare v_date date; v_admin boolean;
begin
  select lists.service_date into v_date from public.setlists lists
    join public.setlist_team_members members on members.team_id = lists.team_id
    where lists.id = p_setlist and members.user_id = auth.uid() for update of lists;
  if not found then raise exception using errcode = '42501', message = 'SETLIST_ACCESS_DENIED'; end if;
  select exists(select 1 from public.saved_song_admins
    where user_id = auth.uid() and revoked_at is null) into v_admin;
  if not private.setlist_week_open(v_date, now()) and not v_admin then
    raise exception using errcode = '42501', message = 'ADMIN_CORRECTION_REQUIRED';
  end if;
end;
$$;

commit;
