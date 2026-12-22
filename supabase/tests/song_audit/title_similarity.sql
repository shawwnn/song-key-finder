-- Suggestions are approximate and never establish song identity.
do $$
begin
  if private.song_title_similarity('goodness of god', 'goodnes of god') < 0.35 then
    raise exception 'Likely typo was missed';
  end if;
  if private.song_title_similarity('amazing grace', 'zzzzzzzz') <> 0 then
    raise exception 'Unrelated titles matched';
  end if;
  if private.song_title_similarity('a', 'b') <> 0 then raise exception 'Short titles failed'; end if;
end;
$$;
