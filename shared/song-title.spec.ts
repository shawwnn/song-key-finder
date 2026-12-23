import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { formatSongTitle } from "./song-title";

const cases: [string, string][] = JSON.parse(
  readFileSync(new URL("./song-title-cases.json", import.meta.url), "utf8"),
);

describe("song title formatting", () => {
  it.each(cases)("formats %s", (input, expected) => {
    expect(formatSongTitle(input)).toBe(expected);
    expect(formatSongTitle(expected)).toBe(expected);
  });

  it("keeps empty input empty", () => {
    expect(formatSongTitle("  ")).toBe("");
  });
});
