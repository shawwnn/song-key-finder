-- Run against a disposable database after migrations.
begin;
do $$
declare
  cases jsonb := $cases$
[
  ["amazing grace", "Amazing Grace"],
  ["the heart of worship", "The Heart of Worship"],
  ["a song for the lord", "A Song for the Lord"],
  ["IN THE PRESENCE OF GOD", "In the Presence of God"],
  ["love and mercy", "Love and Mercy"],
  ["the way to", "The Way To"],
  ["(the) king of kings", "(The) King of Kings"],
  ["(the light) of life", "(The Light) of Life"],
  ["iPhone worship in 3D", "iPhone Worship in 3D"],
  ["songs in USA", "Songs in USA"],
  ["grace — misericordia", "Grace — Misericordia"],
  ["主 の 祈り", "主 の 祈り"],
  ["  be   still  ", "Be Still"],
  ["don't stop believing", "Don't Stop Believing"]
]
$cases$;
  example jsonb;
begin
  for example in select * from jsonb_array_elements(cases) loop
    if private.format_song_title(example->>0) is distinct from example->>1
      or private.format_song_title(example->>1) is distinct from example->>1 then
      raise exception 'Title formatting mismatch: %', example;
    end if;
  end loop;
end;
$$;
rollback;
