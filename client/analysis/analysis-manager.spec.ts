import { afterEach, describe, expect, it, vi } from "vitest";

import { AnalysisManager } from "./analysis-manager";
import type { StorageLike } from "@/lib/active-analysis-storage";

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

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("AnalysisManager", () => {
  it("restores one active analysis and stops its polling lifecycle", () => {
    vi.useFakeTimers();
    const storage = new MemoryStorage();
    storage.setItem(
      "song-key-finder:active-analysis:v1",
      JSON.stringify({
        version: 1,
        id: "analysis-1",
        url: "https://youtu.be/dQw4w9WgXcQ",
        analysisToken: "token",
        startedAt: Date.now(),
        expiresAt: Date.now() + 60_000,
        ownerUserId: null,
      }),
    );

    const manager = new AnalysisManager(storage);
    expect(manager.restore(null)).toMatchObject({
      id: "analysis-1",
      status: "processing",
    });
    manager.stop();
    expect(manager.getSnapshot()).toBeNull();
  });

  it("starts an analysis and replaces an existing active record", async () => {
    const storage = new MemoryStorage();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(
            JSON.stringify({ status: "processing", analysisToken: "token" }),
            {
              status: 202,
            },
          ),
        ),
      ),
    );
    const manager = new AnalysisManager(storage);
    const first = await manager.start("https://youtu.be/first01", null);
    const second = await manager.start("https://youtu.be/second", null);
    expect(second.id).not.toBe(first.id);
    expect(manager.getSnapshot()).toMatchObject({
      url: "https://youtu.be/second",
    });
  });
});
