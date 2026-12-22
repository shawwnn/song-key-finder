create function private.refresh_song_concerns(p_song uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_title text;
begin
  select private.song_title_key(title) into v_title from public.songs
    where id = p_song and merged_into is null;
  if not found then return; end if;
  perform pg_advisory_xact_lock(hashtextextended(v_title, 0));
  insert into public.song_duplicate_concerns as c(song_a, song_b, fingerprint_a, fingerprint_b)
  select least(p_song, s.id), greatest(p_song, s.id),
    private.song_identity_fingerprint(least(p_song, s.id)),
    private.song_identity_fingerprint(greatest(p_song, s.id))
  from public.songs as s where s.id <> p_song and s.merged_into is null
    and private.song_title_key(s.title) = v_title
  on conflict (song_a, song_b) do update set
    fingerprint_a = excluded.fingerprint_a, fingerprint_b = excluded.fingerprint_b,
    status = 'pending', resolved_at = null, resolved_by = null
  where c.status in ('pending', 'dismissed') and
    (c.fingerprint_a, c.fingerprint_b) is distinct from (excluded.fingerprint_a, excluded.fingerprint_b);
end;
$$;
revoke all on function private.refresh_song_concerns(uuid) from public, anon, authenticated;
