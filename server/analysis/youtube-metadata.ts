import type { SetlistSourceMetadata } from "@shared/setlist-comparison";
import { queueVideoId } from "../../shared/analysis-queue-request";

const maxBytes = 32_768;
async function readBounded(response: Response): Promise<string | null> {
  if (!response.body || Number(response.headers.get("content-length")) > maxBytes) return null;
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let result = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return result + decoder.decode();
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    result += decoder.decode(value, { stream: true });
  }
}
function cleanText(value: unknown, limit: number): string | null {
  if (typeof value !== "string") return null;
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, limit) || null;
}

export async function fetchYoutubeMetadata(
  url: string, request: typeof fetch = fetch,
): Promise<SetlistSourceMetadata | null> {
  const id = queueVideoId(url);
  if (!id) return null;
  const target = new URL("https://www.youtube.com/oembed");
  target.searchParams.set("url", "https://www.youtube.com/watch?v=" + id);
  target.searchParams.set("format", "json");
  try {
    const response = await request(target, { redirect: "error", signal: AbortSignal.timeout(5000) });
    if (!response.ok) return null;
    const body = await readBounded(response);
    if (!body) return null;
    const data = JSON.parse(body) as { title?: unknown; author_name?: unknown } | null;
    const title = cleanText(data?.title, 500);
    return title ? { title, author: cleanText(data?.author_name, 200) } : null;
  } catch {
    return null;
  }
}
