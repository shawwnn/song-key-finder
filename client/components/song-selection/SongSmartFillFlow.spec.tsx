// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SongPicker } from "./SongPicker";
import { SongHistoryTestRouter } from "./song-history-test-router";

vi.mock("@/lib/use-song-matches", () => ({
  useSongMatches: () => ({ matches: [], loading: false, error: "" }),
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("returns a suggested title to search with the unsaved details intact", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true, json: async () => ({ title: "Amazing Grace", author_name: "Choir" }),
  }));
  const save = vi.fn();
  render(<SongHistoryTestRouter><SongPicker setlistId="list" initialQuery="Old Title" onSave={save} />
  </SongHistoryTestRouter>);
  fireEvent.click(screen.getByRole("button", { name: "Create a new song" }));
  fireEvent.change(screen.getByLabelText("YouTube link (optional)"), {
    target: { value: "https://youtu.be/dQw4w9WgXcQ" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Smart Fill" }));
  fireEvent.click(await screen.findByRole("button", { name: "Use suggestion" }));
  expect(screen.getByLabelText("Song title")).toHaveProperty("value", "Amazing Grace");
  fireEvent.click(screen.getByRole("button", { name: "Create a new song" }));
  expect(screen.getByLabelText("YouTube link (optional)")).toHaveProperty("value", "https://youtu.be/dQw4w9WgXcQ");
  expect(screen.getByLabelText("Artist (optional)")).toHaveProperty("value", "Choir");
  expect(save).not.toHaveBeenCalled();
});
