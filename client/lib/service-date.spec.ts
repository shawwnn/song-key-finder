import { describe, expect, it } from "vitest";
import { formatServiceDate } from "./service-date";

describe("formatServiceDate", () => {
  it("includes the weekday for a calendar date", () => {
    expect(formatServiceDate("2026-12-27")).toBe("Sunday, 2026-12-27");
    expect(formatServiceDate("2026-12-28")).toBe("Monday, 2026-12-28");
  });

  it("preserves invalid dates without assigning a weekday", () => {
    expect(formatServiceDate("2026-02-30")).toBe("2026-02-30");
    expect(formatServiceDate("invalid")).toBe("invalid");
  });
});
