create function private.format_song_title(p_title text) returns text
language plpgsql immutable strict set search_path = '' as $$
declare
  v_words text[];
  v_word text;
  v_core text;
  v_lower text;
  v_result text := '';
  i integer;
begin
  v_words := regexp_split_to_array(
    regexp_replace(p_title, '^[[:space:]]+|[[:space:]]+$', '', 'g'), '[[:space:]]+');
  for i in 1..cardinality(v_words) loop
    v_word := v_words[i];
    v_core := regexp_replace(regexp_replace(v_word collate "C", '^[^A-Za-z]+', ''), '[^A-Za-z]+$', '');
    v_lower := lower(v_word collate "C");
    if v_word collate "C" ~ '[^ -~]|[a-z][A-Z]' or v_core = ''
      or v_core = any(array['AI','DJ','EDM','UK','USA','TV']) then
      null;
    elsif i > 1 and i < cardinality(v_words) and lower(v_core collate "C") = any(
      array['a','an','and','as','at','but','by','for','in','nor','of','on','or','so','the','to','up','via','with','yet']
    ) then
      v_word := v_lower;
    else
      v_word := regexp_replace(v_lower, '[a-z]', upper(substring(v_lower from '[a-z]')));
    end if;
    if i > 1 then v_result := v_result || ' '; end if;
    v_result := v_result || v_word;
  end loop;
  return v_result;
end;
$$;
revoke all on function private.format_song_title(text) from public, anon, authenticated;
