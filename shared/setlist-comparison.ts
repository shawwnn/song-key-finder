import type { QueueEntry } from "./analysis-queue";

export interface SetlistComparisonSnapshot {
  itemId: string;
  setlistId: string;
  section: "praise" | "worship";
  position: number;
  songId: string;
  versionId: string | null;
  title: string;
  key: string | null;
  url: string | null;
}

export interface SetlistSourceMetadata {
  title: string;
  author: string | null;
}

export interface SetlistComparison {
  entry: QueueEntry;
  snapshot: SetlistComparisonSnapshot;
  current: SetlistComparisonSnapshot;
  metadata: SetlistSourceMetadata | null;
  metadataStatus: "pending" | "available" | "unavailable";
  expiresAt: number | null;
}
