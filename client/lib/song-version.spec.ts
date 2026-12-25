import { expect, it } from "vitest";
import { songVersionInputSchema } from "./song-version";

it("accepts a title with optional details missing", () => {
  expect(songVersionInputSchema.parse({ title: "  Amazing Grace " })).toEqual({
    title: "Amazing Grace",
    key: null,
    youtubeUrl: null,
    artist: null,
  });
});

it("validates the title and video URL", () => {
  expect(songVersionInputSchema.safeParse({ title: "" }).success).toBe(false);
  expect(
    songVersionInputSchema.safeParse({
      title: "Song",
      youtubeUrl: "https://evil.test",
    }).success,
  ).toBe(false);
});
