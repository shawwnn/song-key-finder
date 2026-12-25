import { describe, expect, it } from "vitest";
import { temporaryFailure } from "./queue-retry";

describe("temporary queue failures", () => {
  it("schedules one retry with provider backoff", () => {
    expect(temporaryFailure(1, 60, 0)).toMatchObject({
      status: "waiting_to_retry",
      nextAt: "1970-01-01T00:01:00.000Z",
    });
  });

  it("finishes after the second attempt", () => {
    expect(temporaryFailure(2).status).toBe("failed");
  });
});
