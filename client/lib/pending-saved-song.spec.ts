import { describe, expect, it } from "vitest";

import {
  PENDING_SAVE_LIFETIME_MS,
  clearPendingSavedSong,
  readPendingSavedSong,
  storePendingSavedSong,
  type StorageLike,
} from "./pending-saved-song";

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

describe("pending saved-song handoff", () => {
  it("stores only the pending musical result and returns it before expiry", () => {
    const storage = new MemoryStorage();
    expect(
      storePendingSavedSong(
        {
          keyTonic: "F#",
          mode: "Minor",
          sourceUrl: "https://youtu.be/dQw4w9WgXcQ",
        },
        storage,
        1_000,
      ),
    ).toBe(true);

    expect(readPendingSavedSong(storage, 1_001)).toEqual({
      status: "ready",
      value: {
        keyTonic: "F#",
        mode: "Minor",
        sourceUrl: "https://youtu.be/dQw4w9WgXcQ",
        idempotencyKey: expect.stringMatching(
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
        ),
        expiresAt: 1_000 + PENDING_SAVE_LIFETIME_MS,
      },
    });
  });

  it("discards expired and malformed handoffs", () => {
    const storage = new MemoryStorage();
    storePendingSavedSong(
      { keyTonic: "C", mode: "Major", sourceUrl: null },
      storage,
      0,
    );
    expect(readPendingSavedSong(storage, PENDING_SAVE_LIFETIME_MS)).toEqual({
      status: "expired",
    });
    expect(readPendingSavedSong(storage)).toEqual({ status: "missing" });

    storage.setItem("song-key-finder:pending-save:v1", "not-json");
    expect(readPendingSavedSong(storage)).toEqual({ status: "invalid" });
  });

  it("clears the handoff after save or cancel", () => {
    const storage = new MemoryStorage();
    storePendingSavedSong(
      { keyTonic: "C", mode: "Major", sourceUrl: null },
      storage,
    );
    clearPendingSavedSong(storage);
    expect(readPendingSavedSong(storage)).toEqual({ status: "missing" });
  });

  it("fails safely when storage is unavailable", () => {
    const storage: StorageLike = {
      getItem() {
        throw new Error("unavailable");
      },
      setItem() {
        throw new Error("unavailable");
      },
      removeItem() {
        throw new Error("unavailable");
      },
    };
    expect(
      storePendingSavedSong(
        { keyTonic: "C", mode: "Major", sourceUrl: null },
        storage,
      ),
    ).toBe(false);
    expect(readPendingSavedSong(storage)).toEqual({ status: "invalid" });
  });
});
