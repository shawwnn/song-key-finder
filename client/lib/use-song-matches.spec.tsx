// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useSongMatches } from "./use-song-matches";

const search = vi.hoisted(() => vi.fn());
vi.mock("./song-selection-repository", () => ({ searchSongMatches: search }));
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.resetAllMocks();
});

it("debounces typing and discards an older response", async () => {
  vi.useFakeTimers();
  let finish!: (value: unknown[]) => void;
  search.mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  search.mockResolvedValueOnce([{ songId: "new" }]);
  const { result, rerender } = renderHook(
    ({ query }) => useSongMatches("list", query),
    {
      initialProps: { query: "gr" },
    },
  );
  await act(async () => {
    vi.advanceTimersByTime(400);
  });
  rerender({ query: "grace" });
  await act(async () => {
    vi.advanceTimersByTime(400);
  });
  await act(async () => {
    finish([{ songId: "old" }]);
  });
  expect(result.current.matches).toEqual([{ songId: "new" }]);
  expect(search).toHaveBeenCalledTimes(2);
});

it("clears prior team matches immediately when the setlist changes", async () => {
  vi.useFakeTimers();
  search.mockResolvedValue([{ songId: "team-a" }]);
  const { result, rerender } = renderHook(
    ({ list }) => useSongMatches(list, "G"),
    {
      initialProps: { list: "a" },
    },
  );
  await act(async () => {
    vi.advanceTimersByTime(400);
  });
  expect(result.current.matches).toHaveLength(1);
  rerender({ list: "b" });
  expect(result.current.matches).toEqual([]);
  expect(result.current.loading).toBe(true);
});
