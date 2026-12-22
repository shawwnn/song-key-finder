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

const api = vi.hoisted(() => ({ getSetlist: vi.fn(), writeSharedSongTool: vi.fn() }));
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
  save
    .mockRejectedValueOnce(new Error("Denied"))
    .mockResolvedValueOnce(undefined);
  render(<WeeklySetlist />);
  await screen.findByText("Saved week", { exact: false });
  const input = screen.getByLabelText("Find or create a song");
  fireEvent.change(input, { target: { value: "Sunday Song" } });
  fireEvent.click(await screen.findByRole("button", { name: "Create a new song" }));
  fireEvent.click(screen.getByRole("button", { name: "Save song" }));
  await screen.findByText("Could not save the song. Please try again.");
  expect(screen.queryByRole("heading", { name: "Sunday Song", level: 3 })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Save song" }));
  await screen.findByRole("heading", { name: "Sunday Song", level: 3 });
  await waitFor(() => expect(save).toHaveBeenCalledTimes(2));
});
