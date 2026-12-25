import { z } from "zod";

const videoId = /^[A-Za-z0-9_-]{11}$/;
const hosts = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"]);

export function queueVideoId(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port || !hosts.has(url.hostname)) {
      return null;
    }
    const id = url.hostname === "youtu.be"
      ? url.pathname.match(/^\/([^/]+)$/)?.[1]
      : url.pathname === "/watch"
        ? url.searchParams.get("v")
        : url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)$/)?.[1];
    return id && videoId.test(id) ? id : null;
  } catch {
    return null;
  }
}

export const queueRequestSchema = z.object({
  url: z.string().max(2048).refine((value) => queueVideoId(value) !== null, "Invalid YouTube video URL"),
  metadata: z.object({
    title: z.string().trim().min(1).max(500),
    author: z.string().trim().max(200).nullable(),
  }).nullable().optional(),
});

export function queueVideoThumbnailUrl(value: string): string | undefined {
  const id = queueVideoId(value);
  return id ? `https://img.youtube.com/vi/${id}/mqdefault.jpg` : undefined;
}
