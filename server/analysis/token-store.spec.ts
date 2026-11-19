import { describe, expect, it } from "vitest";
import { AnalysisTokenStore } from "./token-store";

describe("AnalysisTokenStore", () => {
  it("expires tokens after two hours", () => {
    const store = new AnalysisTokenStore();
    const issuedAt = 1_000_000;
    const token = store.issue("provider-job", issuedAt);

    expect(store.resolve(token, issuedAt + 2 * 60 * 60 * 1000 - 1)).toBe("provider-job");
    expect(store.resolve(token, issuedAt + 2 * 60 * 60 * 1000)).toBeNull();
  });

  it("rejects tampered and unknown tokens", () => {
    const store = new AnalysisTokenStore();
    const token = store.issue("provider-job", 1_000_000);

    expect(store.resolve(`${token}tampered`, 1_000_001)).toBeNull();
    expect(store.resolve("not-a-token", 1_000_001)).toBeNull();
  });
});
