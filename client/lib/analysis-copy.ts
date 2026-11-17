import type { MockErrorReason } from "./mock-analysis";
import type { SongUrlValidation } from "./validate-song-url";

export const SUPPORTED_SOURCE_NOTICE =
  "Prototype accepts YouTube video links only. Source support is subject to verification.";

export const VALID_URL_MESSAGE =
  "Link format looks right. This doesn't confirm that the audio is available or cleared for analysis.";

export const PROCESSING_NOTE =
  "This prototype runs in your browser with sample data. Nothing you enter is sent to an analysis service.";

export const DETECTION_NOTE =
  "This is an illustrative mock result. Key detection can be ambiguous, and no verified confidence indicator is available yet. Treat results as a starting point, not a final answer.";

export function getUrlValidationMessage(
  validation: SongUrlValidation,
): string | null {
  switch (validation.status) {
    case "empty":
      return "Paste a YouTube link to continue.";
    case "invalid":
      return "That doesn't look like a link to a single YouTube video. Check the address and try again.";
    case "unsupported":
      return `${validation.host} isn't supported yet. Use a YouTube video link instead.`;
    case "valid":
      return null;
  }
}

export const ERROR_COPY: Record<
  MockErrorReason,
  { title: string; description: string; retryable: boolean }
> = {
  unavailable: {
    title: "Analysis is unavailable",
    description:
      "The analysis service isn't responding right now. Try again in a little while.",
    retryable: true,
  },
  timeout: {
    title: "Processing took too long",
    description:
      "The analysis didn't finish in time, so no key was returned. You can try the same link again.",
    retryable: true,
  },
  "rate-limit": {
    title: "Too many requests",
    description:
      "Analysis requests are limited for now. Wait a moment before analyzing another song.",
    retryable: false,
  },
};

export const UNCERTAIN_COPY = {
  title: "The key is inconclusive",
  description:
    "The audio points to more than one likely key, so SongKeyFinder won't guess. Songs that move between keys or borrow chords are harder to read.",
};
