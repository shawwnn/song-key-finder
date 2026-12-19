// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

const repositoryMocks = vi.hoisted(() => ({
  readPersonalSongRecency: vi.fn(),
  readTeamSongRecency: vi.fn(),
  readWeeklySetlist: vi.fn(),
  listWeeklySetlistCorrectionMembers: vi.fn(),
}));
const apiMocks = vi.hoisted(() => ({ getSetlist: vi.fn() }));
vi.mock("@/lib/setlist-edit-api", () => apiMocks);
vi.mock("@/auth/AuthProvider", () => ({
  useAuth: () => ({ isAdmin: false, user: { id: "rara-auth-id" } }),
}));
vi.mock("@/lib/weekly-setlist-repository", () => repositoryMocks);

import SongRecency from "./SongRecency";

it("loads only the signed-in leader history", async () => {
  apiMocks.getSetlist.mockResolvedValue({
    setlist: { teamId: "team-1" },
    members: [],
  });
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
  expect(apiMocks.getSetlist).toHaveBeenCalled();
  expect(repositoryMocks.readTeamSongRecency).toHaveBeenCalledWith("team-1");
});
