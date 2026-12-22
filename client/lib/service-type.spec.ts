import { describe, expect, it } from "vitest";
import {
  DEFAULT_SERVICE_TYPE,
  SERVICE_TYPES,
  serviceTypeLabel,
} from "./service-type";

describe("service types", () => {
  it("defaults to Sunday and includes all requested categories", () => {
    expect(DEFAULT_SERVICE_TYPE).toBe("sunday_celebration");
    expect(SERVICE_TYPES.map((type) => type.label)).toEqual([
      "Sunday celebration",
      "Devotional",
      "Midweek service",
      "Church anniversary",
      "GIMIK anniversary",
      "Convention",
      "Thanksgiving",
      "Declaration night",
      "Others",
    ]);
  });

  it("uses the custom label only for Others", () => {
    expect(serviceTypeLabel("others", "  Youth gathering  ")).toBe(
      "Youth gathering",
    );
    expect(serviceTypeLabel("others", " ")).toBe("Others");
    expect(serviceTypeLabel("devotional", "Ignored")).toBe("Devotional");
    expect(serviceTypeLabel()).toBe("Sunday celebration");
  });
});
