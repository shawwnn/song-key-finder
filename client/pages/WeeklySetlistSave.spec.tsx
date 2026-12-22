// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import WeeklySetlist from "./WeeklySetlist";

afterEach(cleanup);

const save = vi.hoisted(() => vi.fn());
const update = vi.hoisted(() => vi.fn());
vi.mock("@/lib/song-selection-repository", () => ({
  searchSongMatches: async () => [],
  readSongHistory: async () => [],
}));
vi.mock("@/auth/AuthProvider", () => ({ useAuth: () => ({ isAdmin: false }) }));
vi.mock("@/lib/weekly-setlist-repository", async () => {
  const { MOCK_WEEKLY_SETLIST } = await import("@/lib/mock-weekly-setlist");
  return {
    readWeeklySetlist: async () => ({
      ...MOCK_WEEKLY_SETLIST,
      id: "setlist-1",
    }),
    saveWeeklySetlistItem: save,
    updateWeeklySetlistItem: update,
  };
});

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

it("keeps details editable after failure and confirms them after retry", async () => {
  update
    .mockRejectedValueOnce(new Error("Denied"))
    .mockResolvedValueOnce(undefined);
  render(<WeeklySetlist />);
  await screen.findByText("Saved week", { exact: false });
  const slot = screen
    .getByRole("heading", { name: "Lift Our Voices" })
    .closest("li")!;
  fireEvent.click(within(slot).getByText("Edit details"));
  const key = screen.getByRole("textbox", { name: "Key for Lift Our Voices" });
  fireEvent.change(key, { target: { value: "Am" } });
  fireEvent.click(within(slot).getByText("Set key"));
  await screen.findByText("Could not save setlist details.");
  expect(within(slot).queryByText("Am")).toBeNull();
  fireEvent.click(within(slot).getByText("Set key"));
  await within(slot).findByText("Am");
});
