// Prototype data only. No analysis engine produces these values.

export interface MusicalKey {
  tonic: string;
  accidental?: "♯" | "♭";
  mode: "Major" | "Minor";
}

export type MockScenario =
  "sample" | "uncertain" | "unavailable" | "timeout" | "rate-limit";

export type MockErrorReason = "unavailable" | "timeout" | "rate-limit";

export type MockOutcome =
  | { status: "success"; key: MusicalKey; sourceLabel: string }
  | { status: "uncertain"; candidates: MusicalKey[] }
  | { status: "error"; reason: MockErrorReason };

export const MOCK_PROCESSING_MS = 2200;

export const MOCK_SCENARIOS: { value: MockScenario; label: string }[] = [
  { value: "sample", label: "Sample result" },
  { value: "uncertain", label: "Uncertain key" },
  { value: "unavailable", label: "Unavailable" },
  { value: "timeout", label: "Timeout" },
  { value: "rate-limit", label: "Rate limit" },
];

export const SAMPLE_KEY: MusicalKey = {
  tonic: "F",
  accidental: "♯",
  mode: "Minor",
};

export const SAMPLE_SOURCE_LABEL = "Sample track · mock data";

const SAMPLE_CANDIDATES: MusicalKey[] = [
  { tonic: "A", mode: "Minor" },
  { tonic: "C", mode: "Major" },
];

export function getMockOutcome(scenario: MockScenario): MockOutcome {
  switch (scenario) {
    case "sample":
      return {
        status: "success",
        key: SAMPLE_KEY,
        sourceLabel: SAMPLE_SOURCE_LABEL,
      };
    case "uncertain":
      return { status: "uncertain", candidates: SAMPLE_CANDIDATES };
    case "unavailable":
    case "timeout":
    case "rate-limit":
      return { status: "error", reason: scenario };
  }
}
