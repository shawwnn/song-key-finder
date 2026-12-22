import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ auth: { getUser: vi.fn() }, rpc: vi.fn() }));
vi.mock("@/lib/supabase", () => ({ supabase: mocks }));

import { saveWeeklySetlistItem } from "./weekly-setlist-repository";

beforeEach(() => {
  vi.resetAllMocks();
  mocks.auth.getUser.mockResolvedValue({ data: { user: { id: "user" } } });
  mocks.rpc.mockResolvedValue({ error: null });
});

it("sends the selected version to the protected save", async () => {
  await saveWeeklySetlistItem("list", "praise", 1, "Grace", { songId: "song", versionId: "version" });
  expect(mocks.rpc).toHaveBeenCalledWith("save_setlist_song", {
    p_setlist: "list", p_section: "praise", p_position: 1, p_song: "song", p_title: "Grace",
    p_key: null, p_url: null, p_artist: null, p_version: "version", p_create_new: false,
  });
});

it("propagates a failed save", async () => {
  mocks.rpc.mockResolvedValue({ error: { code: "23505" } });
  await expect(saveWeeklySetlistItem("list", "worship", 2, "Grace")).rejects.toThrow("could not be saved");
});
