create function public.admin_song_duplicate_count() returns bigint
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_song_admin();
  return (select count(*) from public.song_duplicate_concerns where status = 'pending');
end;
$$;
revoke all on function public.admin_song_duplicate_count() from public, anon;
grant execute on function public.admin_song_duplicate_count() to authenticated;
