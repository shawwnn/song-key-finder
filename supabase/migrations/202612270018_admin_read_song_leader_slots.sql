create function public.admin_read_song_leader_slots(p_offset integer)
returns table(item_id uuid, setlist_id uuid, service_date date, team text, section text, slot_position smallint,
  title text, leader_id uuid, leader_name text)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_song_admin();
  if p_offset is null or p_offset < 0 then raise exception 'Invalid page'; end if;
  return query select i.id, l.id, l.service_date, t.name, i.section, i.position, s.title, r.id, r.display_name
    from public.setlist_items as i join public.setlists as l on l.id = i.setlist_id
    join public.setlist_teams as t on t.id = l.team_id join public.songs as s on s.id = i.song_id
    left join public.setlist_roster_members as r on r.id = i.song_leader_member_id and r.team_id = l.team_id
    where l.service_date < current_date order by l.service_date desc, l.id, i.section, i.position
    limit 50 offset p_offset;
end;
$$;
revoke all on function public.admin_read_song_leader_slots(integer) from public, anon;
grant execute on function public.admin_read_song_leader_slots(integer) to authenticated;
