import { expect, it, vi } from "vitest";
import { matchSongVersion } from "./song-version-match";
import { readSongLeaderOptions } from "./song-leader-repository";

const read = vi.hoisted(() => vi.fn());
vi.mock("./shared-song-tool", () => ({ readSharedSongTool: read }));

it("maps version matches and skips incomplete details", async () => {
  expect(await matchSongVersion("list", "Grace", "", "")).toEqual([]);
  read.mockResolvedValueOnce([{ song_id: "song", version_id: "version" }]);
  expect(await matchSongVersion("list", "Grace", "G", "video")).toEqual([
    { songId: "song", versionId: "version" },
  ]);
  expect(read).toHaveBeenCalledWith("list", { action: "match", title: "Grace", key: "G", url: "video" });
});

it("reads leader choices through the shared tool", async () => {
  read.mockResolvedValueOnce([{ member_id: "member", display_name: "Rara" }]);
  expect(await readSongLeaderOptions("list")).toHaveLength(1);
  expect(read).toHaveBeenCalledWith("list", { action: "leaders" });
});
