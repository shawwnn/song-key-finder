import { logQueueError } from "./queue-diagnostics";
import type { QueueRecord, QueueRepository } from "./queue-repository";
import { fetchYoutubeMetadata } from "./youtube-metadata";

export async function captureQueueMetadata(
  entry: QueueRecord, repository: Pick<QueueRepository, "storeMetadata">,
): Promise<void> {
  if (entry.purpose !== "setlist" || !entry.comparison_snapshot || entry.metadata_status !== "pending") return;
  try {
    const metadata = await fetchYoutubeMetadata(entry.url);
    await repository.storeMetadata(entry, metadata);
  } catch (error) {
    logQueueError("metadata", error, entry);
  }
}
