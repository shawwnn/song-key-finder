// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { QueueRequestError, queueApi } from "./queue-api";
import { useSetlistAnalysis } from "./use-setlist-analysis";

vi.mock("./queue-api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./queue-api")>();
  return { ...actual, queueApi: { setlist: vi.fn(), submitSetlist: vi.fn() } };
});
afterEach(() => { cleanup(); vi.resetAllMocks(); });

it("shows a friendly capacity dialog without retrying automatically", async () => {
  vi.mocked(queueApi.setlist).mockResolvedValue({ entry: null, comparison: null });
  vi.mocked(queueApi.submitSetlist).mockRejectedValue(new QueueRequestError("QUEUE_BUSY", "Full"));
  const { result } = renderHook(() => useSetlistAnalysis("item", "link", false));
  await act(async () => { await result.current.submit(); });
  expect(result.current.full).toBe(true);
  expect(result.current.error).toBe("");
  act(() => result.current.dismissFull());
  expect(result.current.full).toBe(false);
  expect(queueApi.submitSetlist).toHaveBeenCalledOnce();
});
