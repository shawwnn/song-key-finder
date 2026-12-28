import type { Response } from "express";
import { queueFailure } from "../../shared/analysis-queue-errors";
import { logQueueError } from "./queue-diagnostics";
import { QueueStorageUnavailable } from "./queue-database";

export function sendQueueAuthFailure(res: Response, unavailable: boolean, message: string): void {
  res.status(unavailable ? 503 : 401).json({ error: unavailable
    ? { code: "AUTH_UNAVAILABLE", message: "Sign-in verification is temporarily unavailable. Please retry." }
    : { code: "AUTH_UNAUTHORIZED", message } });
}

export function sendQueueRouteError(res: Response, error: unknown): void {
  logQueueError("route", error);
  const storage = error instanceof QueueStorageUnavailable;
  res.status(storage ? 503 : 500).json({
    error: queueFailure(storage ? "STORAGE_UNAVAILABLE" : "APPLICATION_ERROR"),
  });
}
