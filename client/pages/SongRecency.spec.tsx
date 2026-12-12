// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

const repositoryMocks = vi.hoisted(() => ({
  readPersonalSongRecency: vi.fn(),
  readTeamSongRecency: vi.fn(),
  readWeeklySetlist: vi.fn(),
  listWeeklySetlistCorrectionMembers: vi.fn(),
}));
vi.mock("@/auth/AuthProvider", () => ({
  useAuth: () => ({ isAdmin: false, user: { id: "rara-auth-id" } }),
}));
vi.mock("@/lib/weekly-setlist-repository", () => repositoryMocks);

import SongRecency from "./SongRecency";

it("loads only the signed-in leader history", async () => {
  repositoryMocks.readWeeklySetlist.mockResolvedValue({ teamId: "team-1" });
  repositoryMocks.readTeamSongRecency.mockResolvedValue([]);
  repositoryMocks.readPersonalSongRecency.mockResolvedValue([
    {
      songId: "song-1",
      title: "Older Song",
      lastPerformedOn: "2026-11-01",
      timesPerformed: 1,
    },
  ]);
  render(<SongRecency />);
  expect(screen.getByText("My history")).toBeTruthy();
  await screen.findByText(/Older Song/);
  expect(repositoryMocks.readPersonalSongRecency).toHaveBeenCalledWith(
    "rara-auth-id",
  );
  expect(repositoryMocks.readWeeklySetlist).toHaveBeenCalled();
  expect(repositoryMocks.readTeamSongRecency).toHaveBeenCalledWith("team-1");
});
