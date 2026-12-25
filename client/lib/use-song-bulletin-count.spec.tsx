// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useSongBulletinCount } from "./use-song-bulletin-count";

const readCount = vi.hoisted(() => vi.fn());
vi.mock("@/lib/song-bulletin-reads", () => ({ readDuplicateCount: readCount }));
afterEach(() => vi.clearAllMocks());

it("refreshes after a resolution and hides the count for non-admins", async () => {
  readCount.mockResolvedValueOnce(2).mockResolvedValueOnce(0);
  const { result, rerender } = renderHook(
    ({ enabled }) => useSongBulletinCount(enabled),
    {
      initialProps: { enabled: false },
    },
  );
  expect(readCount).not.toHaveBeenCalled();
  rerender({ enabled: true });
  await waitFor(() => expect(result.current).toBe(2));
  act(() => window.dispatchEvent(new Event("song-bulletin-changed")));
  await waitFor(() => expect(result.current).toBe(0));
  rerender({ enabled: false });
  expect(result.current).toBe(0);
});
