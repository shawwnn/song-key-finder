import { queueVideoId } from "../../shared/analysis-queue-request";
import { MagicChordsError } from "../providers/magic-chords";
import type { AnalysisProvider } from "../providers/types";
import type { QueueRecord, QueueRepository, QueueUpdate } from "./queue-repository";
import { temporaryFailure } from "./queue-retry";

function submissionFailure(error: unknown, attempts: number): QueueUpdate {
  if (error instanceof MagicChordsError) {
    if (error.status === 429 || error.status === 503) {
      return temporaryFailure(attempts, error.retryAfterSeconds);
    }
    if ([400, 404, 415].includes(error.status)) {
      return { status: "failed", error: { code: "UNSUPPORTED_SOURCE", message: "This video cannot be analyzed." } };
    }
  }
  return {
    status: "failed",
    error: { code: "SUBMISSION_UNCERTAIN", message: "The provider submission could not be confirmed." },
  };
}

export async function submitQueueClaim(
  entry: QueueRecord,
  repository: Pick<QueueRepository, "update">,
  provider: AnalysisProvider,
): Promise<void> {
  if (!queueVideoId(entry.url)) {
    await repository.update(entry, {
      status: "failed", error: { code: "INVALID_SOURCE", message: "The song link or key changed." },
    });
    return;
  }
  let jobId: string;
  try {
    jobId = (await provider.submitUrl(entry.url)).providerJobId;
  } catch (error) {
    await repository.update(entry, submissionFailure(error, entry.attempts));
    return;
  }
  await repository.update(entry, {
    status: "processing",
    jobId,
    nextAt: new Date(Date.now() + 5_000).toISOString(),
  });
}
