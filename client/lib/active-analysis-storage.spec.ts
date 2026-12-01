import { describe, expect, it } from "vitest";

import {
  clearActiveAnalysis,
  readActiveAnalysis,
  storeActiveAnalysis,
  type StorageLike,
} from "./active-analysis-storage";

class MemoryStorage implements StorageLike {
  values = new Map<string, string>();

  getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string) {
    this.values.set(key, value);
  }

  removeItem(key: string) {
    this.values.delete(key);
  }
}

const record = {
  id: "analysis-1",
  url: "https://youtu.be/dQw4w9WgXcQ",
  analysisToken: "opaque-song-key-finder-token",
  startedAt: 1_000,
  expiresAt: 7_200_000,
  ownerUserId: "00000000-0000-4000-8000-000000000001",
};

describe("active analysis storage", () => {
  it("round-trips the minimal active record", () => {
    const storage = new MemoryStorage();
    expect(storeActiveAnalysis(record, storage)).toBe(true);
    expect(readActiveAnalysis(storage, 2_000)).toEqual({ status: "ready", value: record });
  });

  it("removes expired and malformed records", () => {
    const storage = new MemoryStorage();
    storeActiveAnalysis(record, storage);
    expect(readActiveAnalysis(storage, record.expiresAt)).toEqual({ status: "expired" });
    storage.setItem("song-key-finder:active-analysis:v1", "not-json");
    expect(readActiveAnalysis(storage)).toEqual({ status: "invalid" });
  });

  it("clears the active record safely", () => {
    const storage = new MemoryStorage();
    storeActiveAnalysis(record, storage);
    clearActiveAnalysis(storage);
    expect(readActiveAnalysis(storage)).toEqual({ status: "missing" });
  });
});
