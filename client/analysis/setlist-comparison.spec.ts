import { expect, it } from "vitest";
import { comparisonDifferences, equivalentKey } from "./setlist-comparison";
import type { SetlistComparison } from "@shared/setlist-comparison";

it.each([["C# Major", "Db"], ["Bb Minor", "A#"], ["B# Major", "C"]])(
  "recognizes equivalent keys %s and %s", (entered, tonic) => {
    const mode = entered.includes("Minor") ? "Minor" : "Major";
    expect(equivalentKey(entered, { tonic, mode })).toBe(true);
  },
);

it("keeps modes and meaningful title words distinct", () => {
  expect(equivalentKey("C Major", { tonic: "C", mode: "Minor" })).toBe(false);
  const comparison = {
    current: { title: "  Amazing   Grace ", key: "C#" },
    metadata: { title: "amazing grace" },
    entry: { status: "complete", key: { tonic: "Db", mode: "Major" } },
  } as SetlistComparison;
  expect(comparisonDifferences(comparison)).toEqual({ title: false, key: false });
  comparison.metadata!.title = "Amazing Grace Live";
  expect(comparisonDifferences(comparison).title).toBe(true);
});
