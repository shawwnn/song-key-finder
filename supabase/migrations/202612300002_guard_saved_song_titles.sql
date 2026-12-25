alter table public.saved_songs
  add column title_spelling_override boolean not null default false;

create function private.guard_saved_song_title() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_override text := nullif(current_setting('songkey.title_spelling_override', true), '');
begin
  if v_override is not null then new.title_spelling_override := v_override::boolean; end if;
  if tg_op = 'UPDATE' then
    if new.song_title is not distinct from old.song_title
      and new.title_spelling_override is not distinct from old.title_spelling_override then
      return new;
    end if;
  end if;
  if not new.title_spelling_override then
    new.song_title := private.format_song_title(new.song_title);
  end if;
  return new;
end;
$$;

revoke all on function private.guard_saved_song_title() from public, anon, authenticated;
create trigger guard_saved_song_title before insert or update of song_title, title_spelling_override
  on public.saved_songs for each row execute function private.guard_saved_song_title();
