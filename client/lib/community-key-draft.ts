import type { CommunitySummary } from "./community-types";

const aliases: Record<string, string> = { Db: "C#", Eb: "D#", Gb: "F#", Ab: "G#", Bb: "A#" };
export type KeyDraft = { key: string; minor: boolean };

export function keyDraft(key: string, mode: string): KeyDraft {
  return { key: aliases[key] ?? key, minor: mode === "Minor" };
}

export function sameKeyDraft(left: KeyDraft, right: KeyDraft) {
  return left.key === right.key && left.minor === right.minor;
}

export function findKeySuggestion(suggestions: CommunitySummary["suggestions"], draft: KeyDraft) {
  return suggestions.find((item) => sameKeyDraft(keyDraft(item.key, item.mode), draft));
}
