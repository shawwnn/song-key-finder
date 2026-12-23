import type { QueueUpdate } from "./queue-repository";

export function temporaryFailure(attempts: number, retryAfterSeconds = 30, now = Date.now()): QueueUpdate {
  const error = { code: "PROVIDER_UNAVAILABLE", message: "The analysis provider is temporarily unavailable." };
  if (attempts >= 2) return { status: "failed", error };
  const delay = Math.max(1, retryAfterSeconds) * 1000;
  return { status: "waiting_to_retry", error, nextAt: new Date(now + delay).toISOString() };
}
