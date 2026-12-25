import { expect, it, vi } from "vitest";
import { fetchYoutubeMetadata } from "./youtube-metadata";

it("uses the fixed oEmbed origin and cleans source text", async () => {
  const request = vi.fn().mockResolvedValue(new Response(JSON.stringify({
    title: "  Amazing Grace\nLive  ", author_name: "  Choir  ",
  })));
  const result = await fetchYoutubeMetadata("https://youtu.be/dQw4w9WgXcQ", request);
  expect(result).toEqual({ title: "Amazing Grace Live", author: "Choir" });
  const [target, options] = request.mock.calls[0];
  expect(target.origin + target.pathname).toBe("https://www.youtube.com/oembed");
  expect(target.searchParams.get("url")).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  expect(options.redirect).toBe("error");
  expect(options.signal).toBeInstanceOf(AbortSignal);
});

it("does not fetch untrusted URLs", async () => {
  const request = vi.fn();
  expect(await fetchYoutubeMetadata("https://evil.example/watch?v=dQw4w9WgXcQ", request)).toBeNull();
  expect(request).not.toHaveBeenCalled();
});

it("treats timeouts, invalid JSON and oversized responses as unavailable", async () => {
  const request = vi.fn()
    .mockRejectedValueOnce(new Error("timeout"))
    .mockResolvedValueOnce(new Response("not json"))
    .mockResolvedValueOnce(new Response("x".repeat(32_769)))
    .mockResolvedValueOnce(new Response('{"title":null}'));
  for (let n = 0; n < 4; n++) {
    expect(await fetchYoutubeMetadata("https://youtu.be/dQw4w9WgXcQ", request)).toBeNull();
  }
});
