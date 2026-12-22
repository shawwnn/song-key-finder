import { describe, expect, it } from "vitest";
import { normalizeSongTitle } from "./song-identity";

describe("song title search normalization", () => {
  it("ignores case and repeated whitespace", () => {
    expect(normalizeSongTitle("  Amazing\t Grace  ")).toBe("amazing grace");
  });

  it("keeps punctuation and accents meaningful", () => {
    expect(normalizeSongTitle("Él, Él")).toBe("él, él");
  });
});
