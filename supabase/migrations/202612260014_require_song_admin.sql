create function private.require_song_admin() returns void
language plpgsql stable set search_path = '' as $$
begin
  if not private.is_saved_song_admin() then
    raise exception using errcode = '42501', message = 'ADMIN_REQUIRED';
  end if;
end;
$$;
revoke all on function private.require_song_admin() from public, anon, authenticated;
