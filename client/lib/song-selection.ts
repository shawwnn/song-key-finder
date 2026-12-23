import type { SongLeaderChoice } from "./song-leader";

export interface SongHistoryEntry {
  itemId: string;
  songId: string;
  versionId: string | null;
  serviceDate: string;
  section: "praise" | "worship";
  sectionLeader: string | null;
  songLeader?: string | null;
  key: string | null;
  youtubeUrl: string | null;
  artist: string | null;
}

export interface SongMatch {
  songId: string;
  title: string;
  kind: "exact" | "prefix" | "similar";
  preview: SongHistoryEntry | null;
}

export interface SongSelection {
  leader?: SongLeaderChoice;
  title: string;
  songId?: string;
  versionId?: string;
  key?: string;
  youtubeUrl?: string;
  artist?: string;
  createNew?: boolean;
  titleSpellingOverride?: boolean;
}
