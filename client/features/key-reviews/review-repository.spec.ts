import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ from: vi.fn(), summaries: vi.fn() }));
vi.mock("@/lib/supabase", () => ({ supabase: { from: mocks.from } }));
vi.mock("@/lib/community-read", () => ({ readCommunitySummaries: mocks.summaries }));

import { listReviewPage } from "./review-repository";

const row = (index: number) => ({
  id: `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`,
  poster_id: "00000000-0000-4000-8000-000000000100",
  title: `Song ${index}`, artist: null, source_url: null, created_at: "2026-12-01T00:00:00Z",
});

function setup(rows: unknown[]) {
  const query = {
    select: vi.fn().mockReturnThis(), is: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(), limit: vi.fn().mockReturnThis(), or: vi.fn().mockReturnThis(),
    then: (resolve: (result: unknown) => void) => resolve({ data: rows, error: null }),
  };
  mocks.from.mockReturnValue(query);
  return query;
}

beforeEach(() => { vi.clearAllMocks(); mocks.summaries.mockResolvedValue(new Map()); });

describe("review page repository", () => {
  it("uses a stable cursor and requests summaries only for the returned page", async () => {
    const rows = Array.from({ length: 21 }, (_, index) => row(index + 1));
    const query = setup(rows);
    const page = await listReviewPage("choir", row(1));
    expect(mocks.from).toHaveBeenCalledWith("song_posts");
    expect(query.order).toHaveBeenCalledWith("created_at", { ascending: true });
    expect(query.order).toHaveBeenCalledWith("id", { ascending: true });
    expect(query.or).toHaveBeenCalledTimes(2);
    expect(page.posts).toHaveLength(20);
    expect(page.next?.id).toBe(row(20).id);
    expect(mocks.summaries).toHaveBeenCalledWith(rows.slice(0, 20).map((item) => item.id));
  });

  it("rejects malformed records", async () => {
    setup([{ ...row(1), id: "invalid" }]);
    await expect(listReviewPage("", null)).rejects.toThrow();
    expect(mocks.summaries).not.toHaveBeenCalled();
  });
});
