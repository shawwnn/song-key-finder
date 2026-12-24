import { validateSongUrl } from "./validate-song-url";

export interface YouTubeOEmbedResponse {
  title: string;
  author_name?: string;
}

export interface YouTubeQueueMetadata {
  title: string;
  author: string | null;
}

export async function fetchYouTubeMetadata(
  sourceUrl: string, signal?: AbortSignal,
): Promise<Pick<YouTubeOEmbedResponse, "title" | "author_name">> {
  const validation = validateSongUrl(sourceUrl);
  if (validation.status !== "valid") {
    throw new Error("Invalid YouTube video URL");
  }

  const response = await fetch(
    `https://www.youtube.com/oembed?url=${encodeURIComponent(sourceUrl)}&format=json`,
    signal ? { signal } : undefined,
  );
  if (!response.ok) throw new Error("YouTube title unavailable");

  const data = (await response.json()) as Partial<YouTubeOEmbedResponse>;
  if (typeof data.title !== "string" || !data.title.trim()) {
    throw new Error("YouTube title unavailable");
  }
  return { title: data.title.trim(), author_name: typeof data.author_name === "string" ? data.author_name.trim() : undefined };
}

export async function fetchYouTubeTitle(sourceUrl: string): Promise<string> {
  return (await fetchYouTubeMetadata(sourceUrl)).title;
}

export async function fetchYouTubeQueueMetadata(sourceUrl: string): Promise<YouTubeQueueMetadata> {
  const metadata = await fetchYouTubeMetadata(sourceUrl);
  return { title: metadata.title, author: metadata.author_name ?? null };
}
