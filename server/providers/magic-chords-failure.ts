import type { QueueFailureCode } from "../../shared/analysis-queue-errors";

const videoReasons: Record<string, QueueFailureCode> = {
  VIDEO_PRIVATE: "VIDEO_PRIVATE",
  PRIVATE_VIDEO: "VIDEO_PRIVATE",
  VIDEO_NOT_FOUND: "VIDEO_UNAVAILABLE",
  VIDEO_UNAVAILABLE: "VIDEO_UNAVAILABLE",
  AGE_RESTRICTED: "VIDEO_RESTRICTED",
  REGION_RESTRICTED: "VIDEO_RESTRICTED",
  GEO_BLOCKED: "VIDEO_RESTRICTED",
  LIVE_STREAM_UNSUPPORTED: "LIVE_STREAM_UNSUPPORTED",
};

export function providerFailureCode(status: number, body: Record<string, unknown>): QueueFailureCode {
  const error = body.error && typeof body.error === "object" ? body.error as Record<string, unknown> : {};
  const reason = error.code ?? body.code ?? body.reason;
  const key = typeof reason === "string" ? reason.toUpperCase().replace(/[ -]+/g, "_") : "";
  if (Object.prototype.hasOwnProperty.call(videoReasons, key)) return videoReasons[key];
  return [400, 404, 415].includes(status) ? "UNSUPPORTED_SOURCE" : "PROVIDER_UNAVAILABLE";
}
