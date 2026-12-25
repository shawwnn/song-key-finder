import { queueFailure, safeQueueFailure } from "../../shared/analysis-queue-errors";
import { MagicChordsError } from "../providers/magic-chords";
import type { AnalysisProvider } from "../providers/types";
import type { QueueRecord, QueueRepository, QueueUpdate } from "./queue-repository";
import { logQueueDiagnostic } from "./queue-diagnostics";
import { temporaryFailure } from "./queue-retry";

function pollAgain(jobId: string, seconds = 8): QueueUpdate {
  return { status: "processing", jobId, nextAt: new Date(Date.now() + Math.max(1, seconds) * 1000).toISOString() };
}

export async function pollQueueClaim(
  entry: QueueRecord,
  repository: Pick<QueueRepository, "update">,
  provider: AnalysisProvider,
): Promise<void> {
  const jobId = entry.provider_job_id;
  if (!jobId) return;
  let change: QueueUpdate;
  if (entry.started_at && Date.now() - Date.parse(entry.started_at) > 7_200_000) {
    change = { status: "failed", error: queueFailure("ANALYSIS_EXPIRED") };
  } else {
    try {
      const state = await provider.getStatus(jobId);
      if (state.status === "processing") change = pollAgain(jobId);
      else if (state.status === "complete") {
        change = { status: "complete", result: await provider.getResult(jobId) };
      }
      else if (state.error?.code === "RATE_LIMITED") change = pollAgain(jobId, state.error.retryAfterSeconds ?? 30);
      else if (state.error?.code === "ANALYSIS_EXPIRED") change = temporaryFailure(entry.attempts);
      else {
        change = { status: "failed", error: safeQueueFailure(state.error?.code) };
      }
    } catch (error) {
      if (error instanceof MagicChordsError && error.code === "INVALID_PROVIDER_RESULT") {
        change = { status: "failed", error: queueFailure("INVALID_PROVIDER_RESULT") };
      } else {
        logQueueDiagnostic("poll", "PROVIDER_UNAVAILABLE", entry);
        change = pollAgain(jobId, error instanceof MagicChordsError ? error.retryAfterSeconds ?? 30 : 30);
      }
    }
  }
  if (change.status === "failed") logQueueDiagnostic("poll", safeQueueFailure(change.error.code).code, entry);
  await repository.update(entry, change);
}
