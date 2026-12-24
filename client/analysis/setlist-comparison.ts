import type { AnalysisKey } from "@shared/api";
import type { SetlistComparison } from "@shared/setlist-comparison";
import { suggestYouTubeSong } from "@shared/youtube-song-suggestion";

const pitches: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function keyIdentity(value: string): string | null {
  const match = value.trim().match(/^([A-G])([#b]?)(?:\s*(major|minor|maj|min|m))?$/i);
  if (!match) return null;
  const accidental = match[2] === "#" ? 1 : match[2].toLowerCase() === "b" ? -1 : 0;
  const pitch = (pitches[match[1].toUpperCase()] + accidental + 12) % 12;
  const minor = match[3] === "m" || /^(minor|min)$/i.test(match[3] ?? "");
  const mode = minor ? "Minor" : "Major";
  return `${pitch}:${mode}`;
}

export function equivalentKey(entered: string | null, detected: AnalysisKey): boolean {
  if (!entered) return false;
  const identity = keyIdentity(entered);
  return identity !== null && identity === keyIdentity(`${detected.tonic} ${detected.mode}`);
}

export function comparisonDifferences(comparison: SetlistComparison) {
  const { entry, current, metadata } = comparison;
  const normalize = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();
  const suggestion = metadata ? suggestYouTubeSong(metadata.title, metadata.author) : null;
  return {
    title: Boolean(suggestion && !suggestion.needsReview && normalize(suggestion.title) !== normalize(current.title)),
    key: entry.status === "complete" && !equivalentKey(current.key, entry.key),
  };
}

export function sameSnapshot(a: SetlistComparison["current"], b: SetlistComparison["current"]): boolean {
  const fields = ["itemId", "setlistId", "section", "position", "songId", "versionId", "title", "key", "url"] as const;
  return fields.every((field) => a[field] === b[field]);
}

export function comparisonKeyOptions(comparison: SetlistComparison): { value: string; label: string }[] {
  if (comparison.entry.status !== "complete") return [];
  const { key, alternatives = [] } = comparison.entry;
  const options: { value: string; label: string }[] = [];
  for (const [index, candidate] of [key, ...alternatives].entries()) {
    const value = `${candidate.tonic} ${candidate.mode}`;
    if (!/^[A-G](#|b)? (Major|Minor)$/.test(value) || equivalentKey(comparison.current.key, candidate)) continue;
    if (options.some((option) => keyIdentity(option.value) === keyIdentity(value))) continue;
    options.push({ value, label: index === 0 ? "Detected key" : "Alternative estimate" });
  }
  return options;
}
