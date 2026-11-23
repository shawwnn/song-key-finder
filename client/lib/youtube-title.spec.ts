import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchYouTubeTitle } from "./youtube-title";

afterEach(() => vi.unstubAllGlobals());

describe("fetchYouTubeTitle", () => {
  it("returns the title from YouTube oEmbed", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ title: "Blue in Green" }),
    }));

    await expect(fetchYouTubeTitle("https://youtu.be/dQw4w9WgXcQ")).resolves.toBe("Blue in Green");
  });

  it("reports unavailable metadata without exposing the response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchYouTubeTitle("https://youtu.be/dQw4w9WgXcQ")).rejects.toThrow("YouTube title unavailable");
  });
});
