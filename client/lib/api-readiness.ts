import { useSyncExternalStore } from "react";

import { apiUrl } from "./api-url";

export type ApiReadiness = "idle" | "warming" | "ready" | "timedOut";

const WARMUP_TIMEOUT_MS = 60_000;
const READY_STALE_MS = 10 * 60_000;

let readiness: ApiReadiness = "idle";
let readyAt: number | null = null;
let warmupPromise: Promise<boolean> | null = null;
let warmupController: AbortController | null = null;
let warmupTimeout: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

export function getApiReadiness(): ApiReadiness {
  return readiness;
}

export function subscribeToApiReadiness(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setReadiness(next: ApiReadiness): void {
  readiness = next;
  listeners.forEach((listener) => listener());
}

export function warmApi(): Promise<boolean> {
  if (
    readiness === "ready" &&
    readyAt !== null &&
    Date.now() - readyAt < READY_STALE_MS
  )
    return Promise.resolve(true);
  if (warmupPromise) return warmupPromise;

  setReadiness("warming");
  warmupController = new AbortController();

  warmupPromise = new Promise<boolean>((resolve) => {
    let settled = false;

    const finish = (success: boolean) => {
      if (settled) return;
      settled = true;
      if (warmupTimeout) clearTimeout(warmupTimeout);
      warmupTimeout = null;
      warmupController = null;
      warmupPromise = null;
      readyAt = success ? Date.now() : null;
      setReadiness(success ? "ready" : "timedOut");
      resolve(success);
    };

    warmupTimeout = setTimeout(() => {
      warmupController?.abort();
      finish(false);
    }, WARMUP_TIMEOUT_MS);

    void fetch(apiUrl("/api/ping"), {
      cache: "no-store",
      credentials: "omit",
      signal: warmupController.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("API warm-up failed");
        const body: unknown = await response.json();
        if (
          !body ||
          typeof body !== "object" ||
          typeof (body as { message?: unknown }).message !== "string"
        )
          throw new Error("API warm-up returned an invalid response");
        finish(true);
      })
      .catch(() => finish(false));
  });

  return warmupPromise;
}

export function useApiReadiness(): ApiReadiness {
  return useSyncExternalStore(
    subscribeToApiReadiness,
    getApiReadiness,
    () => "idle",
  );
}

/** Reset the singleton between unit tests without exposing a production reset path. */
export function resetApiReadinessForTests(): void {
  if (warmupTimeout) clearTimeout(warmupTimeout);
  warmupController?.abort();
  warmupTimeout = null;
  warmupController = null;
  warmupPromise = null;
  readiness = "idle";
  readyAt = null;
  listeners.clear();
}
