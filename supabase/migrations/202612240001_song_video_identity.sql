create function private.song_video_id(p_url text) returns text
language plpgsql immutable strict set search_path = '' as $$
declare
  v_host text;
  v_path text;
  v_id text;
begin
  if lower(left(p_url, 8)) <> 'https://' then return null; end if;
  v_host := lower(substring(p_url from '^.{8}([^/]+)'));
  v_path := regexp_replace(p_url, '^.{8}[^/]+', '');
  if v_host in ('youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com')
    and v_path like '/watch?%' then
    v_id := substring(v_path from '[?&]v=([^&#]*)');
  elsif v_host in ('youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com')
    and v_path like '/shorts/%' then
    v_id := substring(v_path from '^/shorts/([^/?#]+)(?:[?#].*)?$');
  elsif v_host = 'youtu.be' then
    v_id := substring(v_path from '^/([^/?#]+)(?:[?#].*)?$');
  end if;
  if v_id ~ '^[A-Za-z0-9_-]{11}$' then return v_id; end if;
  return null;
end;
$$;

revoke all on function private.song_video_id(text) from public, anon, authenticated;
