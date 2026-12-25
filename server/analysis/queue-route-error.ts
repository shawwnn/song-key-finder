import type { Response } from "express";
import { queueFailure } from "../../shared/analysis-queue-errors";
import { logQueueError } from "./queue-diagnostics";
import { QueueStorageUnavailable } from "./queue-database";

export function sendQueueRouteError(res: Response, error: unknown): void {
  logQueueError("route", error);
  const storage = error instanceof QueueStorageUnavailable;
  res.status(storage ? 503 : 500).json({
    error: queueFailure(storage ? "STORAGE_UNAVAILABLE" : "APPLICATION_ERROR"),
  });
}
