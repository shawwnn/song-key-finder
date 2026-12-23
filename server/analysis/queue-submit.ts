import { queueFailure, safeQueueFailure } from "../../shared/analysis-queue-errors";
import { queueVideoId } from "../../shared/analysis-queue-request";
import { MagicChordsError } from "../providers/magic-chords";
import type { AnalysisProvider } from "../providers/types";
import type { QueueRecord, QueueRepository, QueueUpdate } from "./queue-repository";
import { logQueueDiagnostic } from "./queue-diagnostics";
import { temporaryFailure } from "./queue-retry";

function submissionFailure(error: unknown, attempts: number): QueueUpdate {
  if (error instanceof MagicChordsError) {
    if (error.status === 429) return temporaryFailure(attempts, error.retryAfterSeconds);
    const videoCodes = ["UNSUPPORTED_SOURCE", "VIDEO_PRIVATE", "VIDEO_UNAVAILABLE",
      "VIDEO_RESTRICTED", "LIVE_STREAM_UNSUPPORTED"];
    if (videoCodes.includes(error.code)) return { status: "failed", error: safeQueueFailure(error.code) };
  }
  return { status: "failed", error: queueFailure("SUBMISSION_UNCERTAIN") };
}

export async function submitQueueClaim(
  entry: QueueRecord,
  repository: Pick<QueueRepository, "update">,
  provider: AnalysisProvider,
): Promise<void> {
  if (!queueVideoId(entry.url)) {
    await repository.update(entry, {
      status: "failed", error: queueFailure("INVALID_SOURCE"),
    });
    return;
  }
  let jobId: string;
  try {
    jobId = (await provider.submitUrl(entry.url)).providerJobId;
  } catch (error) {
    const change = submissionFailure(error, entry.attempts);
    if ("error" in change) logQueueDiagnostic("submit", safeQueueFailure(change.error.code).code, entry);
    await repository.update(entry, change);
    return;
  }
  await repository.update(entry, {
    status: "processing",
    jobId,
    nextAt: new Date(Date.now() + 5_000).toISOString(),
  });
}
