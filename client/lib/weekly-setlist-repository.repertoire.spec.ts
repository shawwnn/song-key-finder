import { expect, it, vi } from "vitest";

const supabaseMocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase", () => ({ supabase: supabaseMocks }));

import { setTeamRepertoireMembership } from "./weekly-setlist-repository";

it("sends the admin repertoire membership payload", async () => {
  supabaseMocks.rpc.mockResolvedValue({ error: null });
  await setTeamRepertoireMembership("team-1", "song-1", true);
  expect(supabaseMocks.rpc).toHaveBeenCalledWith("admin_set_team_repertoire", {
    p_team_id: "team-1",
    p_song_id: "song-1",
    p_include: true,
  });
});
