// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SongPicker } from "./SongPicker";
import { SongHistoryTestRouter } from "./song-history-test-router";

import { exampleMatch as match } from "./song-picker-fixtures";

vi.mock("@/lib/use-song-matches", () => ({
  useSongMatches: () => ({ matches: [match], loading: false, error: "" }),
}));
vi.mock("@/lib/song-version-match", () => ({
  matchSongVersion: async () => [],
}));
afterEach(cleanup);

it("saves edited details under the selected song", async () => {
  const save = vi.fn().mockResolvedValue(undefined);
  render(<SongHistoryTestRouter><SongPicker setlistId="list" onSave={save} /></SongHistoryTestRouter>);
  fireEvent.click(screen.getByRole("button", { name: /Use this song/ }));
  expect(screen.getByLabelText("Key (optional)")).toHaveProperty("value", "G");
  fireEvent.change(screen.getByLabelText("Key (optional)"), { target: { value: "B" } });
  fireEvent.click(screen.getByRole("button", { name: "Save song" }));
  await waitFor(() => expect(save).toHaveBeenCalledWith({
    title: "Amazing Grace", songId: "song", key: "B",
  }));
});

it("returns to the title search without saving when going back", () => {
  const save = vi.fn();
  render(<SongHistoryTestRouter><SongPicker setlistId="list" initialQuery="Amazing Grace"
    onSave={save} /></SongHistoryTestRouter>);
  fireEvent.click(screen.getByRole("button", { name: /Use this song/ }));
  fireEvent.change(screen.getByLabelText("Key (optional)"), { target: { value: "D" } });
  fireEvent.click(screen.getByRole("button", { name: "Back" }));
  expect(screen.getByLabelText("Song title")).toHaveProperty("value", "Amazing Grace");
  expect(save).not.toHaveBeenCalled();
});

it("starts the existing song search with a suggested title", () => {
  render(<SongHistoryTestRouter>
    <SongPicker setlistId="list" initialQuery="Suggested Title" onSave={vi.fn()} />
  </SongHistoryTestRouter>);
  expect(screen.getByLabelText("Song title")).toHaveProperty("value", "Suggested Title");
  fireEvent.change(screen.getByLabelText("Song title"), { target: { value: "Edited Title" } });
  expect(screen.getByLabelText("Song title")).toHaveProperty("value", "Edited Title");
});
