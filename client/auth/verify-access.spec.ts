// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { verifyAccess } from "./verify-access";

describe("verifyAccess", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("recovers from a network error and a gateway page before granting access", async () => {
    const fetchMock = vi.fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce({ ok: false, status: 502, json: async () => { throw new SyntaxError(); } })
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ allowed: true }) });
    vi.stubGlobal("fetch", fetchMock);
    const result = verifyAccess("test-token", new AbortController().signal);
    await vi.advanceTimersByTimeAsync(3000);
    await expect(result).resolves.toBe("allowed");
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[0][1].headers).toEqual({ authorization: "Bearer test-token" });
  });

  it.each([
    [403, { allowed: false, code: "AUTH_FORBIDDEN" }, "denied"],
    [401, { allowed: false, code: "AUTH_UNAUTHORIZED" }, "unauthorized"],
    [503, { allowed: false, code: "AUTH_NOT_CONFIGURED" }, "unavailable"],
    [200, { allowed: false }, "unavailable"],
  ])("fails closed without retrying a definitive response", async (status, body, expected) => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: status === 200, status, json: async () => body });
    vi.stubGlobal("fetch", fetchMock);
    await expect(verifyAccess("test-token", new AbortController().signal)).resolves.toBe(expected);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("stops retrying when the session changes", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError("offline"));
    vi.stubGlobal("fetch", fetchMock);
    const controller = new AbortController();
    const result = verifyAccess("test-token", controller.signal);
    await vi.advanceTimersByTimeAsync(0);
    controller.abort();
    await expect(result).resolves.toBe("unreachable");
    await vi.advanceTimersByTimeAsync(5000);
    expect(fetchMock).toHaveBeenCalledOnce();
  });
});
