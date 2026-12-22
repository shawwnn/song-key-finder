import { expect, it, vi } from "vitest";
import {
  readSongHistory,
  searchSongMatches,
} from "./song-selection-repository";

const rpc = vi.hoisted(() => vi.fn());
vi.mock("./shared-song-tool", () => ({ readSharedSongTool: rpc }));
vi.mock("@/lib/supabase", () => ({ supabase: { rpc } }));
const row = {
  item_id: "item",
  song_id: "song",
  version_id: "version",
  service_date: "2026-12-01",
  section: "praise",
  section_leader: "Rara",
  service_key: "G",
  youtube_url: null,
  artist: null,
};

it("joins previews to matches and preserves missing history", async () => {
  rpc
    .mockResolvedValueOnce([
        { song_id: "song", title: "Grace", match_kind: "exact" },
        { song_id: "other", title: "Grace", match_kind: "exact" },
    ])
    .mockResolvedValueOnce([row]);
  const matches = await searchSongMatches("list", "Grace");
  expect(matches[0].preview).toMatchObject({
    versionId: "version",
    key: "G",
    sectionLeader: "Rara",
  });
  expect(matches[1].preview).toBeNull();
});

it("pages history and surfaces database errors", async () => {
  rpc
    .mockResolvedValueOnce({ data: [row] })
    .mockRejectedValueOnce(new Error("Song tools are unavailable."));
  expect(await readSongHistory("list", "song", 20)).toHaveLength(1);
  expect(rpc).toHaveBeenLastCalledWith("read_setlist_song_history_with_leader", {
    p_setlist: "list",
    p_song: "song",
    p_limit: 20,
    p_offset: 20,
  });
  await expect(searchSongMatches("list", "Grace")).rejects.toThrow(
    "Song tools are unavailable.",
  );
});
