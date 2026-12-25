export const QUEUE_FAILURE_MESSAGES = {
  INVALID_SOURCE: "Enter a valid YouTube video link.",
  UNSUPPORTED_SOURCE: "This video could not be used. The provider did not give a reason. Try another link.",
  VIDEO_PRIVATE: "This video is private. Try a video that is publicly available.",
  VIDEO_UNAVAILABLE: "This video is unavailable. Try another link.",
  VIDEO_RESTRICTED: "This video has viewing restrictions. Try another link.",
  LIVE_STREAM_UNSUPPORTED: "This live stream cannot be analyzed. Try a recorded video.",
  PROVIDER_UNAVAILABLE: "The analysis provider is temporarily unavailable. Try again later.",
  STORAGE_UNAVAILABLE: "Queue storage is unavailable. Check activity before trying again.",
  APPLICATION_ERROR: "The app could not complete this request. Try again later.",
  SUBMISSION_UNCERTAIN: "Submission could not be confirmed. Check activity before retrying.",
  ANALYSIS_EXPIRED: "The analysis is no longer available. Try again.",
  ANALYSIS_FAILED: "This video could not be analyzed. Try another link.",
  INVALID_PROVIDER_RESULT: "The provider returned no usable key. Try another link.",
} as const;

export type QueueFailureCode = keyof typeof QUEUE_FAILURE_MESSAGES;

export function queueFailure(code: QueueFailureCode) {
  return { code, message: QUEUE_FAILURE_MESSAGES[code] };
}

export function safeQueueFailure(code: unknown) {
  const known = typeof code === "string" && Object.prototype.hasOwnProperty.call(QUEUE_FAILURE_MESSAGES, code);
  return queueFailure(known ? code as QueueFailureCode : "ANALYSIS_FAILED");
}

const unsupportedSources = new Set<string>([
  "INVALID_SOURCE", "UNSUPPORTED_SOURCE", "VIDEO_PRIVATE", "VIDEO_UNAVAILABLE",
  "VIDEO_RESTRICTED", "LIVE_STREAM_UNSUPPORTED",
]);

export function isUnsupportedQueueSource(code: string): boolean {
  return unsupportedSources.has(code);
}
