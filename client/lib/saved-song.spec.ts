import { describe, expect, it } from "vitest";

import { normalizeYouTubeReference, savedSongInputSchema } from "./saved-song";

describe("savedSongInputSchema", () => {
  it("accepts a manual song without a URL and trims its title", () => {
    expect(
      savedSongInputSchema.parse({
        songTitle: "  Let It Be  ",
        keyTonic: "C",
        mode: "Major",
        sourceUrl: "",
      }),
    ).toEqual({
      songTitle: "Let It Be",
      artist: null,
      keyTonic: "C",
      mode: "Major",
      sourceUrl: null,
    });
  });

  it("normalizes a supported YouTube reference to HTTPS", () => {
    expect(normalizeYouTubeReference("youtu.be/dQw4w9WgXcQ")).toBe(
      "https://youtu.be/dQw4w9WgXcQ",
    );
  });

  it("rejects blank titles, unsupported modes, and non-YouTube URLs", () => {
    expect(
      savedSongInputSchema.safeParse({
        songTitle: "   ",
        keyTonic: "C",
        mode: "Major",
      }).success,
    ).toBe(false);
    expect(
      savedSongInputSchema.safeParse({
        songTitle: "Example",
        keyTonic: "C",
        mode: "Dorian",
      }).success,
    ).toBe(false);
    expect(
      savedSongInputSchema.safeParse({
        songTitle: "Example",
        keyTonic: "C",
        mode: "Major",
        sourceUrl: "https://example.com/song",
      }).success,
    ).toBe(false);
  });

  it("rejects insecure YouTube references", () => {
    expect(() => normalizeYouTubeReference("http://youtu.be/dQw4w9WgXcQ")).toThrow(
      "HTTPS",
    );
  });
});
