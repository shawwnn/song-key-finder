// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { fetchYouTubeMetadata } from "./youtube-title";
import { useYouTubeSmartFill } from "./use-youtube-smart-fill";

vi.mock("./youtube-title", () => ({ fetchYouTubeMetadata: vi.fn() }));
afterEach(() => { cleanup(); vi.resetAllMocks(); });
const url = "https://youtu.be/dQw4w9WgXcQ";

it("offers metadata without changing the draft", async () => {
  vi.mocked(fetchYouTubeMetadata).mockResolvedValue({ title: "Amazing Grace", author_name: "Choir" });
  const { result } = renderHook(() => useYouTubeSmartFill(url));
  await act(async () => { await result.current.lookup(); });
  expect(result.current.proposal).toEqual({ title: "Amazing Grace", author_name: "Choir" });
  act(() => result.current.clear());
  expect(result.current.proposal).toBeNull();
});

it("discards a lookup when the link changes", async () => {
  let finish!: (value: { title: string }) => void;
  vi.mocked(fetchYouTubeMetadata).mockReturnValue(new Promise((resolve) => { finish = resolve; }));
  const { result, rerender } = renderHook(({ link }) => useYouTubeSmartFill(link), { initialProps: { link: url } });
  let pending!: Promise<void>;
  act(() => { pending = result.current.lookup(); });
  const signal = vi.mocked(fetchYouTubeMetadata).mock.calls[0][1];
  rerender({ link: "https://youtu.be/abcdefghijk" });
  expect(signal?.aborted).toBe(true);
  await act(async () => { finish({ title: "Old title" }); await pending; });
  expect(result.current.proposal).toBeNull();
});

it("preserves the draft on lookup failure", async () => {
  vi.mocked(fetchYouTubeMetadata).mockRejectedValue(new Error("unavailable"));
  const { result } = renderHook(() => useYouTubeSmartFill(url));
  await act(async () => { await result.current.lookup(); });
  expect(result.current.error).toContain("Could not read");
  expect(result.current.proposal).toBeNull();
});
