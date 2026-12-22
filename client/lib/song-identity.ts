import { validateSongUrl } from "./validate-song-url";

/** Search normalization only. A normalized title never establishes song identity. */
export function normalizeSongTitle(title: string): string {
  return title.trim().replace(/\s+/g, " ").toLowerCase();
}

/** Return the ID only for a supported HTTPS video URL. */
export function getSongVideoId(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port)
      return null;
    if (
      ![
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
        "music.youtube.com",
        "youtu.be",
      ].includes(url.hostname)
    ) {
      return null;
    }
    const result = validateSongUrl(value);
    return result.status === "valid" ? result.videoId : null;
  } catch {
    return null;
  }
}
