create function private.guard_catalog_song_title() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.title is not distinct from old.title then return new; end if;
  if coalesce(nullif(current_setting('songkey.title_spelling_override', true), ''), 'false') <> 'true' then
    new.title := private.format_song_title(new.title);
  end if;
  return new;
end;
$$;
revoke all on function private.guard_catalog_song_title() from public, anon, authenticated;
create trigger guard_catalog_song_title before insert or update of title on public.songs
  for each row execute function private.guard_catalog_song_title();
