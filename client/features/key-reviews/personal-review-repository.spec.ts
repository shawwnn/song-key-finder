import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), configured: true }));
vi.mock("@/lib/supabase", () => ({
  get supabase() { return mocks.configured ? { rpc: mocks.rpc } : null; },
}));

import { listPersonalReviews, REVIEW_PAGE_SIZE } from "./personal-review-repository";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const entry = (n: number) => ({
  post: {
    id: id(n), poster_id: id(100), title: `Song ${n}`, artist: null,
    source_url: null, created_at: "2026-12-01T00:00:00Z",
  },
  summary: {
    postId: id(n), recordingId: null, key: "G", mode: "Major", count: 0,
    avatars: [], suggestions: [], keyChanges: false, adminOverride: false,
    mySuggestion: null, needsReview: true,
  },
  pendingAt: "2026-12-01T00:00:00Z", reviewedAt: null,
});

beforeEach(() => {
  vi.resetAllMocks();
  mocks.configured = true;
});

describe("personal review repository", () => {
  it("requests the selected view and trims and bounds search", async () => {
    mocks.rpc.mockResolvedValue({ data: [], error: null });
    await expect(listPersonalReviews(`  ${"a".repeat(120)}  `, 20, true))
      .resolves.toEqual({ entries: [], next: undefined });
    expect(mocks.rpc).toHaveBeenCalledWith("list_personal_key_reviews", {
      p_search: "a".repeat(100), p_offset: 20, p_history: true,
    });
  });

  it("uses the extra entry to determine the next offset without displaying it", async () => {
    mocks.rpc.mockResolvedValue({
      data: Array.from({ length: REVIEW_PAGE_SIZE + 1 }, (_, index) => entry(index + 1)),
      error: null,
    });
    const page = await listPersonalReviews("", 40, false);
    expect(page.entries).toHaveLength(REVIEW_PAGE_SIZE);
    expect(page.next).toBe(60);
    expect(page.entries[REVIEW_PAGE_SIZE - 1]?.post.id).toBe(id(20));
  });

  it("ends pagination when there is no extra entry", async () => {
    mocks.rpc.mockResolvedValue({ data: Array.from({ length: 20 }, (_, n) => entry(n + 1)), error: null });
    expect((await listPersonalReviews("", 0, false)).next).toBeUndefined();
  });

  it("rejects invalid payloads, RPC errors and an unconfigured client", async () => {
    mocks.rpc.mockResolvedValueOnce({ data: [{ ...entry(1), summary: { ...entry(1).summary, mode: "Unknown" } }], error: null });
    await expect(listPersonalReviews("", 0, false)).rejects.toThrow();
    mocks.rpc.mockResolvedValueOnce({ data: null, error: { code: "42501" } });
    await expect(listPersonalReviews("", 0, false)).rejects.toThrow("Could not load personal reviews");
    mocks.configured = false;
    await expect(listPersonalReviews("", 0, false)).rejects.toThrow("Key Reviews is unavailable");
  });
});
