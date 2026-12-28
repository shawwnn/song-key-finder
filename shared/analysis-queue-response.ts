import type { QueueEntry } from "./analysis-queue";

export const ANALYSIS_QUEUE_CAPACITY = 10;

export interface QueueActivityResponse {
  /** Only entries the requester may view. */
  entries: QueueEntry[];
  /** Global number of occupied spots, without private entry details. */
  occupied: number;
  capacity: typeof ANALYSIS_QUEUE_CAPACITY;
  nextOffset?: number;
}

export type QueueErrorCode =
  | "INVALID_SOURCE"
  | "QUEUE_BUSY"
  | "RATE_LIMITED"
  | "AUTH_UNAUTHORIZED"
  | "AUTH_FORBIDDEN"
  | "AUTH_UNAVAILABLE"
  | "PROVIDER_UNAVAILABLE"
  | "STORAGE_UNAVAILABLE"
  | "APPLICATION_ERROR";

export interface QueueErrorResponse {
  error: {
    code: QueueErrorCode;
    message: string;
  };
}

export interface QueueSubmitResponse {
  entryId: string;
  guestToken?: string;
}
