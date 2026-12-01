import { z } from "zod";

import type { ActiveAnalysisStorageRecord } from "./active-analysis";

const STORAGE_KEY = "song-key-finder:active-analysis:v1";
const STORAGE_VERSION = 1;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const recordSchema = z.object({
  version: z.literal(STORAGE_VERSION),
  id: z.string().min(1).max(128),
  url: z.string().url().max(2048),
  analysisToken: z.string().min(1).max(512),
  startedAt: z.number().int().positive(),
  expiresAt: z.number().int().positive(),
  ownerUserId: z.string().uuid().nullable(),
  title: z.string().min(1).max(500).optional(),
});

function browserStorage(): StorageLike | null {
  return typeof window === "undefined" ? null : window.sessionStorage;
}

export function storeActiveAnalysis(
  record: ActiveAnalysisStorageRecord,
  storage: StorageLike | null = browserStorage(),
): boolean {
  if (!storage) return false;

  try {
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: STORAGE_VERSION, ...record }),
    );
    return true;
  } catch {
    return false;
  }
}

export type ActiveAnalysisStorageResult =
  | { status: "ready"; value: ActiveAnalysisStorageRecord }
  | { status: "missing" | "expired" | "invalid" };

export function readActiveAnalysis(
  storage: StorageLike | null = browserStorage(),
  now = Date.now(),
): ActiveAnalysisStorageResult {
  if (!storage) return { status: "missing" };

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { status: "missing" };
    const parsed = recordSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      storage.removeItem(STORAGE_KEY);
      return { status: "invalid" };
    }
    if (parsed.data.expiresAt <= now) {
      storage.removeItem(STORAGE_KEY);
      return { status: "expired" };
    }
    const value: ActiveAnalysisStorageRecord = {
      id: parsed.data.id,
      url: parsed.data.url,
      analysisToken: parsed.data.analysisToken,
      startedAt: parsed.data.startedAt,
      expiresAt: parsed.data.expiresAt,
      ownerUserId: parsed.data.ownerUserId ?? null,
      title: parsed.data.title,
    };
    return { status: "ready", value };
  } catch {
    try {
      storage.removeItem(STORAGE_KEY);
    } catch {
      // Storage failure must not break the analysis page.
    }
    return { status: "invalid" };
  }
}

export function clearActiveAnalysis(
  storage: StorageLike | null = browserStorage(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // Clearing best-effort persistence must not break the app.
  }
}
