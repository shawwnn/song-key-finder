create function private.team_song_history_with_leader(p_team uuid, p_songs uuid[])
returns table(item_id uuid, song_id uuid, version_id uuid, service_date date, section text,
  section_leader text, service_key text, youtube_url text, artist text, song_leader text)
language sql stable set search_path = '' as $$
  select h.*, r.display_name from private.team_song_history(p_team, p_songs) as h
  join public.setlist_items as i on i.id = h.item_id
  left join public.setlist_roster_members as r
    on r.id = i.song_leader_member_id and r.team_id = p_team;
$$;
revoke all on function private.team_song_history_with_leader(uuid, uuid[]) from public, anon, authenticated;
