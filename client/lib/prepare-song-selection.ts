import { getSongVideoId } from "./song-identity";
import { normalizeYouTubeReference } from "./saved-song";
import type { SongSelection } from "./song-selection";

export function prepareSongSelection(
  title: string,
  songId: string | undefined,
  fields: { key: string; url: string; artist: string },
): SongSelection {
  const cleanTitle = title.trim();
  const key = fields.key.trim();
  const artist = fields.artist.trim();
  if (
    !cleanTitle ||
    cleanTitle.length > 200 ||
    key.length > 12 ||
    artist.length > 200
  ) {
    throw new Error("Check the song title, key and artist lengths.");
  }
  const url = normalizeYouTubeReference(fields.url);
  const videoId = url ? getSongVideoId(url) : null;
  if (url && !videoId) throw new Error("Enter a valid YouTube video URL.");
  return {
    title: cleanTitle,
    ...(songId ? { songId } : { createNew: true }),
    ...(key ? { key } : {}),
    ...(artist ? { artist } : {}),
    ...(videoId
      ? { youtubeUrl: `https://www.youtube.com/watch?v=${videoId}` }
      : {}),
  };
}
