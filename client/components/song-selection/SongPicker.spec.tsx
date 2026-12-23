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
vi.mock("@/lib/song-selection-repository", () => ({
  readSongHistory: async () => [
    { ...match.preview!, itemId: "two", versionId: "v2", key: "A" },
  ],
}));
vi.mock("@/lib/song-version-match", () => ({
  matchSongVersion: async () => [],
}));
afterEach(cleanup);

it("selects an older version and saves edited details under the same song", async () => {
  const save = vi.fn().mockResolvedValue(undefined);
  render(
    <SongHistoryTestRouter>
      <SongPicker setlistId="list" onSave={save} />
    </SongHistoryTestRouter>,
  );
  fireEvent.click(screen.getByRole("button", { name: /Use this song/ }));
  expect(screen.getByLabelText("Key (optional)")).toHaveProperty("value", "G");
  fireEvent.click(
    screen.getByRole("button", { name: "View previous versions" }),
  );
  fireEvent.click(
    await screen.findByRole("button", { name: /Use version recorded/ }),
  );
  await waitFor(() =>
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "View previous versions" }),
    ),
  );
  fireEvent.change(screen.getByLabelText("Key (optional)"), {
    target: { value: "B" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save song" }));
  await waitFor(() =>
    expect(save).toHaveBeenCalledWith({
      title: "Amazing Grace",
      songId: "song",
      key: "B",
    }),
  );
});

it("preserves edited fields when returning from history", async () => {
  render(
    <SongHistoryTestRouter>
      <SongPicker setlistId="list" onSave={vi.fn()} />
    </SongHistoryTestRouter>,
  );
  fireEvent.click(screen.getByRole("button", { name: /Use this song/ }));
  fireEvent.change(screen.getByLabelText("Key (optional)"), {
    target: { value: "D" },
  });
  fireEvent.click(
    screen.getByRole("button", { name: "View previous versions" }),
  );
  await screen.findByRole("heading", { name: "Amazing Grace", level: 1 });
  fireEvent.click(screen.getByRole("button", { name: /Back to setlist/ }));
  await waitFor(() =>
    expect(screen.getByLabelText("Key (optional)")).toHaveProperty(
      "value",
      "D",
    ),
  );
});

it("starts the existing song search with a suggested title", () => {
  render(<SongHistoryTestRouter>
    <SongPicker setlistId="list" initialQuery="Suggested Title" onSave={vi.fn()} />
  </SongHistoryTestRouter>);
  expect(screen.getByLabelText("Song title")).toHaveProperty("value", "Suggested Title");
  fireEvent.change(screen.getByLabelText("Song title"), { target: { value: "Edited Title" } });
  expect(screen.getByLabelText("Song title")).toHaveProperty("value", "Edited Title");
});
