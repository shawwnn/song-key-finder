-- Run as the migration owner in a disposable database.
do $$
begin
  if private.song_video_id('https://youtu.be/abcdefghijk') is distinct from 'abcdefghijk'
    or private.song_video_id('https://www.youtube.com/watch?t=2&v=abcdefghijk') is distinct from 'abcdefghijk'
    or private.song_video_id('https://youtube.com/shorts/abcdefghijk') is distinct from 'abcdefghijk'
    or private.song_video_id('https://youtube.com.evil.test/watch?v=abcdefghijk') is not null
    or private.song_video_id('https://user@youtube.com/watch?v=abcdefghijk') is not null
    or private.song_video_id('http://youtu.be/abcdefghijk') is not null
    or private.song_video_id('https://youtube.com/watch?v=short') is not null then
    raise exception 'Video identity validation failed';
  end if;
end;
$$;
