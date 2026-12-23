import { expect, it } from "vitest";
import { queueFailure, safeQueueFailure } from "./analysis-queue-errors";

it("uses only approved messages for stored or unknown failures", () => {
  expect(safeQueueFailure("VIDEO_PRIVATE")).toEqual(queueFailure("VIDEO_PRIVATE"));
  expect(safeQueueFailure("secret provider response")).toEqual(queueFailure("ANALYSIS_FAILED"));
  expect(safeQueueFailure("__proto__")).toEqual(queueFailure("ANALYSIS_FAILED"));
});
