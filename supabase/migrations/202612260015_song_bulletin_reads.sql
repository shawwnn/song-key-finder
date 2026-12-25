create function public.admin_read_song_duplicates(p_offset integer) returns table(
  concern_id uuid, song_a uuid, title_a text, song_b uuid, title_b text, created_at timestamptz
) language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_song_admin();
  if p_offset is null or p_offset < 0 then raise exception 'Invalid page'; end if;
  return query select c.id, a.id, a.title, b.id, b.title, c.created_at
    from public.song_duplicate_concerns as c join public.songs as a on a.id = c.song_a
    join public.songs as b on b.id = c.song_b where c.status = 'pending'
    order by c.created_at, c.id limit 50 offset p_offset;
end;
$$;

revoke all on function public.admin_read_song_duplicates(integer) from public, anon;
grant execute on function public.admin_read_song_duplicates(integer) to authenticated;
