import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("./supabase", () => ({ supabase: { rpc: mocks.rpc } }));
import { listSongView } from "./song-post-list";

const id = "00000000-0000-4000-8000-000000000001";
const entry = {
  post: { id, poster_id: id, poster_name: "Member", song_id: null, title: "Morning Light",
    artist: null, source_url: null, key_tonic: "G", mode: "Major",
    created_at: "2026-12-01T00:00:00Z", deleted_at: null },
  summary: { postId: id, recordingId: null, key: "G", mode: "Major", count: 0,
    avatars: [], suggestions: [], keyChanges: false, adminOverride: false, mySuggestion: null },
  lastUsedOn: null,
};
const options = { mine: true, search: "", sort: "posted" as const, descending: true, offset: 0 };
beforeEach(() => vi.resetAllMocks());

describe("song view repository", () => {
  it("passes owner scope, search, sort and deep link to the database", async () => {
    mocks.rpc.mockResolvedValue({ data: [entry], error: null });
    const page = await listSongView({ ...options, search: "  Light  ", sort: "used", offset: 20, postId: id });
    expect(mocks.rpc).toHaveBeenCalledWith("list_song_view", {
      p_mine: true, p_search: "Light", p_sort: "used", p_desc: true, p_offset: 20, p_post: id,
    });
    expect(page.entries[0].post.posterId).toBe(id);
    expect(page.next).toBeUndefined();
  });

  it("uses the extra row to detect another page", async () => {
    mocks.rpc.mockResolvedValue({ data: Array.from({ length: 21 }, () => entry), error: null });
    const page = await listSongView(options);
    expect(page.entries).toHaveLength(20);
    expect(page.next).toBe(20);
  });

  it("rejects malformed and failed responses", async () => {
    mocks.rpc.mockResolvedValueOnce({ data: [{ ...entry, summary: null }], error: null });
    await expect(listSongView(options)).rejects.toThrow();
    mocks.rpc.mockResolvedValueOnce({ data: null, error: { code: "42501" } });
    await expect(listSongView(options)).rejects.toThrow("Could not load Songs");
  });
});
