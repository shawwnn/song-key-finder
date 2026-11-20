import type { MockErrorReason } from "./mock-analysis";
import type { SongUrlValidation } from "./validate-song-url";

export const SUPPORTED_SOURCE_NOTICE =
  "Prototype accepts YouTube video links only. Source support is subject to verification.";

export const VALID_URL_MESSAGE =
  "Link format looks right. This doesn't confirm that the audio is available or cleared for analysis.";

export const PROCESSING_NOTE =
  "Your YouTube link is sent to the authorized analysis provider. Processing can take up to two minutes.";

export const DETECTION_NOTE =
  "This is an estimate, not a guarantee. Songs with key changes, unusual arrangements, speech, or background noise can be harder to analyze.";

export const PROCESSING_STAGES = [
  { after: 0, title: "Preparing your YouTube link", description: "Checking that this is a valid public YouTube video." },
  { after: 2, title: "Sending the song for analysis", description: "The video was accepted and is waiting to be processed." },
  { after: 8, title: "Listening for the musical center", description: "Examining the notes and chords to estimate the most likely key." },
  { after: 18, title: "Comparing possible keys", description: "Checking the strongest candidates because songs can fit more than one key." },
  { after: 30, title: "Finishing the result", description: "Checking the analysis and preparing a clear result for you." },
  { after: 40, title: "Still processing normally", description: "The provider is still working. We are continuing to check for a confirmed result." },
  { after: 65, title: "Checking the analysis", description: "We are reviewing the provider response before showing a result." },
  { after: 85, title: "Still processing", description: "This is taking longer than average, but there is no confirmed failure yet." },
  { after: 105, title: "Final processing check", description: "We are making one final check within the normal two-minute window." },
  { after: 120, title: "Taking longer than expected", description: "The provider has not returned a result within the normal waiting period. You can continue waiting or stop this analysis." },
];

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
