import type { SongLeaderChoice } from "./song-leader";

export function parseSongLeaderChoice(value: string): SongLeaderChoice {
  if (value === "suggested") return { source: "suggested", memberId: null };
  return { source: "manual", memberId: value === "none" ? null : value };
}
