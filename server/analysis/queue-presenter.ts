import { queueFailure, safeQueueFailure } from "../../shared/analysis-queue-errors";
import type { QueueEntry } from "@shared/analysis-queue";
import type { QueueRecord } from "./queue-repository";
import { queueVideoThumbnailUrl } from "../../shared/analysis-queue-request";

export function presentQueueEntry(row: QueueRecord): QueueEntry {
  const base = {
    id: row.id,
    url: row.url,
    createdAt: Date.parse(row.created_at),
    title: row.source_metadata?.title ?? row.comparison_snapshot?.title,
    thumbnailUrl: queueVideoThumbnailUrl(row.url),
  };
  const completedAt = Date.parse(row.completed_at ?? row.created_at);
  switch (row.status) {
    case "queued":
      return { ...base, status: "queued" };
    case "processing":
      return { ...base, status: "processing", startedAt: Date.parse(row.started_at ?? row.created_at) };
    case "waiting_to_retry":
      return { ...base, status: "waiting_to_retry", retryAt: Date.parse(row.retry_at ?? row.created_at) };
    case "complete":
      if (row.result?.key) {
        return { ...base, status: "complete", completedAt, key: row.result.key, alternatives: row.result.alternatives };
      }
      return {
        ...base, status: "failed", completedAt,
        error: queueFailure("INVALID_PROVIDER_RESULT"),
      };
    case "failed":
      return {
        ...base, status: "failed", completedAt,
        error: safeQueueFailure(row.error?.code),
      };
  }
}
