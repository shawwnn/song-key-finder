import { describe, expect, it } from "vitest";
import { getSongVideoId, normalizeSongTitle } from "./song-identity";

describe("song title search normalization", () => {
  it("ignores case and repeated whitespace", () => {
    expect(normalizeSongTitle("  Amazing\t Grace  ")).toBe("amazing grace");
  });

  it("keeps punctuation and accents meaningful", () => {
    expect(normalizeSongTitle("Él, Él")).toBe("él, él");
  });
});

it("recognizes equivalent video URLs", () => {
  for (const url of [
    "https://youtu.be/abcdefghijk",
    "https://www.youtube.com/watch?v=abcdefghijk&t=10",
    "https://youtube.com/shorts/abcdefghijk",
  ])
    expect(getSongVideoId(url)).toBe("abcdefghijk");
});

it("rejects unsafe or malformed video references", () => {
  for (const url of [
    "http://youtu.be/abcdefghijk",
    "https://m.youtu.be/abcdefghijk",
    "https://user@youtube.com/watch?v=abcdefghijk",
    "https://youtube.com.evil.test/watch?v=abcdefghijk",
    "https://youtube.com/watch?v=short",
  ])
    expect(getSongVideoId(url)).toBeNull();
});
