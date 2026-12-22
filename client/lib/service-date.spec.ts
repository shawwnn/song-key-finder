import { describe, expect, it } from "vitest";
import { formatServiceDate } from "./service-date";

describe("formatServiceDate", () => {
  it("formats the weekday and full calendar date", () => {
    expect(formatServiceDate("2027-12-12")).toBe("Sunday, December 12, 2027");
    expect(formatServiceDate("2026-12-28")).toBe("Monday, December 28, 2026");
  });

  it("preserves invalid dates", () => {
    expect(formatServiceDate("2026-02-30")).toBe("2026-02-30");
    expect(formatServiceDate("invalid")).toBe("invalid");
  });
});
