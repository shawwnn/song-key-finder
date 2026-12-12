import { expect, it, vi } from "vitest";

const supabaseMocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase", () => ({ supabase: supabaseMocks }));

import { readTeamSongRecency } from "./weekly-setlist-repository";

it("maps the team recency read model", async () => {
  supabaseMocks.rpc.mockResolvedValue({
    data: [
      {
        song_id: "song-1",
        title: "Song One",
        last_performed_on: null,
        times_performed: 0,
      },
    ],
    error: null,
  });
  await expect(readTeamSongRecency("team-1")).resolves.toEqual([
    {
      songId: "song-1",
      title: "Song One",
      lastPerformedOn: null,
      timesPerformed: 0,
    },
  ]);
  expect(supabaseMocks.rpc).toHaveBeenCalledWith(
    "admin_read_team_song_recency",
    { p_team_id: "team-1" },
  );
});
