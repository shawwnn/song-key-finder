import type { SetlistComparison, SetlistComparisonSnapshot } from "@shared/setlist-comparison";
import { presentQueueEntry } from "./queue-presenter";
import type { QueueRecord } from "./queue-repository";

export interface SetlistComparisonRecord {
  entry: QueueRecord;
  current: SetlistComparisonSnapshot;
}

export function presentSetlistComparison(row: SetlistComparisonRecord): SetlistComparison | null {
  const snapshot = row.entry.comparison_snapshot;
  if (!snapshot) return null;
  const source = row.entry.source_metadata;
  return {
    entry: presentQueueEntry(row.entry),
    snapshot,
    current: row.current,
    metadata: source ? { title: source.title, author: source.author } : null,
    metadataStatus: row.entry.metadata_status ?? "pending",
    expiresAt: row.entry.completed_at ? Date.parse(row.entry.completed_at) + 86_400_000 : null,
  };
}
