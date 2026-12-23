// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import WeeklySetlist from "./WeeklySetlist";

afterEach(cleanup);

const api = vi.hoisted(() => ({
  getSetlist: vi.fn(), writeSharedSongTool: vi.fn(), readSharedSongTool: async () => [],
}));
vi.mock("@/lib/song-selection-repository", () => ({
  searchSongMatches: async () => [],
  readSongHistory: async () => [],
}));
vi.mock("@/auth/AuthProvider", () => ({ useAuth: () => ({ status: "signedIn", isAdmin: false }) }));
vi.mock("@/lib/setlist-edit-api", () => api);
vi.mock("@/lib/shared-song-tool", () => api);
vi.mock("@/lib/song-version-match", () => ({ matchSongVersion: async () => [] }));
vi.mock("@/components/weekly-setlist/ServicePicker", () => ({ ServicePicker: () => null }));

it("keeps the slot open after a failed save and confirms a successful retry", async () => {
  const view = {
    id: "week", teamId: "team", serviceDate: "2026-12-27",
    praise: { leader: null, slots: [null, null] }, worship: { leader: null, slots: [null, null] },
  };
  api.getSetlist.mockResolvedValue({
    setlist: view, members: [], activeServiceDate: view.serviceDate, rolloverInMs: 0,
  });
  api.writeSharedSongTool
    .mockRejectedValueOnce(new Error("Denied"))
    .mockResolvedValueOnce({ status: "saved" });
  render(<MemoryRouter><WeeklySetlist /></MemoryRouter>);
  fireEvent.click((await screen.findAllByRole("button", { name: "Add song" }))[0]);
  const input = screen.getByLabelText("Find or create a song");
  fireEvent.change(input, { target: { value: "Sunday Song" } });
  fireEvent.click(await screen.findByRole("button", { name: "Create a new song" }));
  fireEvent.click(screen.getByRole("button", { name: "Save song" }));
  await screen.findByText("Could not save the song. Please try again.");
  expect(screen.getByRole("button", { name: "Save song" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Save song" }));
  await waitFor(() => expect(api.writeSharedSongTool).toHaveBeenCalledTimes(2));
  expect(api.writeSharedSongTool.mock.calls[1][1]).toMatchObject({
    action: "save", section: "praise", position: 1, selection: { title: "Sunday Song" },
  });
});
