import type { QueueFailureCode } from "../../shared/analysis-queue-errors";
import { MagicChordsError } from "../providers/magic-chords";
import { QueueStorageUnavailable } from "./queue-database";

type Stage = "prune" | "claim" | "submit" | "poll" | "route" | "metadata";
type Entry = { id: string; created_at: string };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function logQueueDiagnostic(stage: Stage, code: QueueFailureCode | null, entry?: Entry): void {
  const age = entry ? (Date.now() - Date.parse(entry.created_at)) / 1000 : NaN;
  const memory = process.memoryUsage();
  const event = {
    event: code ? "analysis_queue_failure" : "analysis_queue_sample",
    stage, code: code ?? undefined,
    entryId: entry && uuid.test(entry.id) ? entry.id : undefined,
    ageSeconds: Number.isFinite(age) ? Math.min(604800, Math.max(0, Math.round(age))) : undefined,
    rssMiB: Math.round(memory.rss / 1048576),
    heapMiB: Math.round(memory.heapUsed / 1048576),
  };
  if (code) console.error(JSON.stringify(event));
  else console.info(JSON.stringify(event));
}

export function logQueueError(stage: Stage, error: unknown, entry?: Entry): void {
  const code = error instanceof QueueStorageUnavailable ? "STORAGE_UNAVAILABLE"
    : error instanceof MagicChordsError ? "PROVIDER_UNAVAILABLE" : "APPLICATION_ERROR";
  logQueueDiagnostic(stage, code, entry);
}
