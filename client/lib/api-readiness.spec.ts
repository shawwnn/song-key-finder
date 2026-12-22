// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  getApiReadiness,
  resetApiReadinessForTests,
  warmApi,
} from "./api-readiness";

describe("api readiness", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetApiReadinessForTests();
  });

  afterEach(() => {
    resetApiReadinessForTests();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("marks the API ready after a successful ping", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ message: "ping" }),
      }),
    );

    const result = warmApi();
    expect(getApiReadiness()).toBe("warming");
    await expect(result).resolves.toBe(true);
    expect(getApiReadiness()).toBe("ready");
  });

  it("shares one in-flight ping between callers", async () => {
    let resolveFetch:
      | ((value: {
          ok: boolean;
          json: () => Promise<{ message: string }>;
        }) => void)
      | undefined;
    const fetchMock = vi.fn().mockImplementation(
      () =>
        new Promise<{ ok: boolean; json: () => Promise<{ message: string }> }>(
          (resolve) => {
            resolveFetch = resolve;
          },
        ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const first = warmApi();
    const second = warmApi();
    expect(first).toBe(second);
    expect(fetchMock).toHaveBeenCalledOnce();

    resolveFetch?.({ ok: true, json: async () => ({ message: "ping" }) });
    await expect(first).resolves.toBe(true);
  });

  it("does not treat an HTML loading page as a ready API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => {
          throw new SyntaxError("Unexpected '<'");
        },
      }),
    );

    await expect(warmApi()).resolves.toBe(false);
    expect(getApiReadiness()).toBe("timedOut");
  });

  it("checks the API again after a previously ready connection becomes stale", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ message: "ping" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await warmApi();
    await vi.advanceTimersByTimeAsync(10 * 60_000);
    await warmApi();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(getApiReadiness()).toBe("ready");
  });

  it("enables fallback after the maximum warm-up wait", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(
        (_input: RequestInfo, init?: RequestInit) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => {
              reject(new DOMException("Aborted", "AbortError"));
            });
          }),
      ),
    );

    const result = warmApi();
    await vi.advanceTimersByTimeAsync(60_000);

    await expect(result).resolves.toBe(false);
    expect(getApiReadiness()).toBe("timedOut");
  });
});
