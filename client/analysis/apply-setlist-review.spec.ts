import { beforeEach, expect, it, vi } from "vitest";
import type { SetlistComparison } from "@shared/setlist-comparison";
import { applySetlistReview } from "./apply-setlist-review";
import { queueApi } from "./queue-api";

vi.mock("./queue-api", () => ({ queueApi: { setlist: vi.fn(), applyComparison: vi.fn() } }));
beforeEach(() => vi.resetAllMocks());
const comparison = {
  current: { itemId: "item", versionId: "version", title: "Old", key: "D", url: "link" }, metadata: { title: "New" },
  entry: { id: "entry", status: "complete" },
} as SetlistComparison;

it("returns title and key as drafts without writing", async () => {
  vi.mocked(queueApi.setlist).mockResolvedValue({ entry: comparison.entry, comparison });
  expect(await applySetlistReview("item", comparison, true, "C Major", false)).toEqual({
    kind: "title", choice: { itemId: "item", versionId: "version", title: "New", key: "C Major", url: "link" },
  });
  expect(queueApi.applyComparison).not.toHaveBeenCalled();
});

it("requires renewed review when the slot changed", async () => {
  const changed = { ...comparison, current: { ...comparison.current, key: "F" } };
  vi.mocked(queueApi.setlist).mockResolvedValue({ entry: changed.entry, comparison: changed });
  expect(await applySetlistReview("item", comparison, false, "C Major", false))
    .toEqual({ kind: "changed", comparison: changed });
  expect(queueApi.applyComparison).not.toHaveBeenCalled();
});

it("passes the reviewed snapshot and preserves the confirmation warning", async () => {
  vi.mocked(queueApi.setlist).mockResolvedValue({ entry: comparison.entry, comparison });
  vi.mocked(queueApi.applyComparison).mockResolvedValue({ status: "confirmation_required", count: 3, field: "key" });
  expect(await applySetlistReview("item", comparison, false, "C Major", false)).toEqual({ kind: "confirm", count: 3 });
  expect(queueApi.applyComparison).toHaveBeenCalledWith("item", {
    entryId: "entry", expected: comparison.current, key: "C Major", confirmed: false,
  });
});
