import { validateSongUrl } from "./validate-song-url";

export interface YouTubeOEmbedResponse {
  title: string;
}

export async function fetchYouTubeTitle(sourceUrl: string): Promise<string> {
  const validation = validateSongUrl(sourceUrl);
  if (validation.status !== "valid") {
    throw new Error("Invalid YouTube video URL");
  }

  const response = await fetch(
    `https://www.youtube.com/oembed?url=${encodeURIComponent(sourceUrl)}&format=json`,
  );
  if (!response.ok) throw new Error("YouTube title unavailable");

  const data = (await response.json()) as Partial<YouTubeOEmbedResponse>;
  if (typeof data.title !== "string" || !data.title.trim()) {
    throw new Error("YouTube title unavailable");
  }
  return data.title.trim();
}
