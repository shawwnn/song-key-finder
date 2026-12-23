// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { queueApi } from "./queue-api";
import { useQueueController } from "./use-queue-controller";

vi.mock("@/auth/AuthProvider", () => ({ useAuth: () => ({ status: "signedOut", user: null }) }));
vi.mock("./use-queue-activity", () => ({ useQueueActivity: () => ({ refresh: () => {} }) }));
vi.mock("./queue-api", () => ({
  queueApi: { config: vi.fn().mockResolvedValue({ enabled: true }), submit: vi.fn() },
}));

it("uses the first guest token for every link in the same batch", async () => {
  sessionStorage.clear();
  vi.mocked(queueApi.submit).mockImplementation(async (_url, token) => ({
    entryId: "entry", ...(token ? {} : { guestToken: "guest-token" }),
  }));
  const { result } = renderHook(() => useQueueController());
  await act(async () => {
    for (let i = 0; i < 10; i++) await result.current.submit(`video-${i}`);
  });
  expect(vi.mocked(queueApi.submit).mock.calls.map(([, token]) => token))
    .toEqual([undefined, ...Array(9).fill("guest-token")]);
  expect(sessionStorage.getItem("song-key-finder:queue-guest:v1")).toBe("guest-token");
});
