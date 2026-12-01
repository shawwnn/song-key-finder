import { z } from "zod";

import {
  KEY_MODES,
  KEY_TONICS,
  normalizeYouTubeReference,
  type KeyMode,
  type KeyTonic,
} from "@/lib/saved-song";
import { createIdempotencyKey } from "@/lib/idempotency";

const STORAGE_KEY = "song-key-finder:pending-save:v1";
export const PENDING_SAVE_LIFETIME_MS = 15 * 60 * 1000;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface PendingSavedSong {
  keyTonic: KeyTonic;
  mode: KeyMode;
  sourceUrl: string | null;
  idempotencyKey: string;
  expiresAt: number;
}

type PendingSavedSongInput = Omit<
  PendingSavedSong,
  "expiresAt" | "idempotencyKey"
> & {
  idempotencyKey?: string;
};

const pendingSavedSongSchema = z.object({
  version: z.literal(1),
  keyTonic: z.enum(KEY_TONICS),
  mode: z.enum(KEY_MODES),
  sourceUrl: z.string().url().nullable(),
  idempotencyKey: z.string().uuid().optional(),
  expiresAt: z.number().int().positive(),
});

function browserStorage(): StorageLike | null {
  return typeof window === "undefined" ? null : window.sessionStorage;
}

export function storePendingSavedSong(
  input: PendingSavedSongInput,
  storage: StorageLike | null = browserStorage(),
  now = Date.now(),
): boolean {
  if (!storage) return false;

  try {
    const value = pendingSavedSongSchema.parse({
      version: 1,
      keyTonic: input.keyTonic,
      mode: input.mode,
      sourceUrl: normalizeYouTubeReference(input.sourceUrl),
      idempotencyKey: input.idempotencyKey ?? createIdempotencyKey(),
      expiresAt: now + PENDING_SAVE_LIFETIME_MS,
    });
    storage.setItem(STORAGE_KEY, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export type PendingSavedSongResult =
  | { status: "ready"; value: PendingSavedSong }
  | { status: "missing" | "expired" | "invalid" };

export function readPendingSavedSong(
  storage: StorageLike | null = browserStorage(),
  now = Date.now(),
): PendingSavedSongResult {
  if (!storage) return { status: "missing" };

  let raw: string | null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return { status: "invalid" };
  }
  if (!raw) return { status: "missing" };

  try {
    const parsed = pendingSavedSongSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      storage.removeItem(STORAGE_KEY);
      return { status: "invalid" };
    }
    if (parsed.data.expiresAt <= now) {
      storage.removeItem(STORAGE_KEY);
      return { status: "expired" };
    }
    const idempotencyKey = parsed.data.idempotencyKey ?? createIdempotencyKey();
    if (!parsed.data.idempotencyKey) {
      try {
        storage.setItem(
          STORAGE_KEY,
          JSON.stringify({ ...parsed.data, idempotencyKey }),
        );
      } catch {
        // A generated key still protects retries during this page lifetime.
      }
    }
    return {
      status: "ready",
      value: {
        keyTonic: parsed.data.keyTonic,
        mode: parsed.data.mode,
        sourceUrl: parsed.data.sourceUrl,
        idempotencyKey,
        expiresAt: parsed.data.expiresAt,
      },
    };
  } catch {
    try {
      storage.removeItem(STORAGE_KEY);
    } catch {
      // Storage is unavailable; return a truthful invalid state.
    }
    return { status: "invalid" };
  }
}

export function clearPendingSavedSong(
  storage: StorageLike | null = browserStorage(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // Clearing a best-effort UX handoff must not break the app.
  }
}
