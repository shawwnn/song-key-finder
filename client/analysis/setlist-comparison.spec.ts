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

it("offers distinct valid estimates and excludes the entered equivalent", async () => {
  const { comparisonKeyOptions } = await import("./setlist-comparison");
  const comparison = {
    current: { key: "Db Major" },
    entry: { status: "complete", key: { tonic: "C#", mode: "Major" }, alternatives: [
      { tonic: "E", mode: "Minor" }, { tonic: "F", mode: "Minor" }, { tonic: "E", mode: "Minor" },
    ] },
  } as SetlistComparison;
  expect(comparisonKeyOptions(comparison)).toEqual([
    { value: "E Minor", label: "Alternative estimate" }, { value: "F Minor", label: "Alternative estimate" },
  ]);
});
