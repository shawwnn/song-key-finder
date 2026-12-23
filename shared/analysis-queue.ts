import type { AnalysisCandidate, AnalysisKey } from "./api";

export type QueueEntryStatus = "queued" | "processing" | "waiting_to_retry" | "complete" | "failed";

export type QueueEntry = {
  id: string;
  url: string;
  createdAt: number;
} & (
  | { status: "queued" }
  | { status: "processing"; startedAt: number }
  | { status: "waiting_to_retry"; retryAt: number }
  | { status: "complete"; completedAt: number; key: AnalysisKey; alternatives?: AnalysisCandidate[] }
  | { status: "failed"; completedAt: number; error: { code: string; message: string } }
);
