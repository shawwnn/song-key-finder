do $$
declare f text;
begin
  foreach f in array array[
    'public.save_setlist_song(uuid,text,smallint,uuid,text,text,text,text,uuid,boolean)',
    'public.save_setlist_song_with_leader(uuid,text,smallint,uuid,text,text,text,text,uuid,boolean,text,uuid)',
    'public.update_setlist_song_details(uuid,text,smallint,text,text,boolean,boolean)',
    'public.update_setlist_song_leader(uuid,uuid,text,uuid)'
  ] loop
    if has_function_privilege('authenticated', f, 'execute') or has_function_privilege('anon', f, 'execute') then
      raise exception 'Legacy song write remains exposed: %', f;
    end if;
  end loop;
  if has_function_privilege('authenticated',
    'public.save_shared_setlist_song(uuid,uuid,text,smallint,jsonb,uuid,uuid,text,uuid,boolean)', 'execute') then
    raise exception 'Shared write bypasses server verification';
  end if;
end;
$$;
