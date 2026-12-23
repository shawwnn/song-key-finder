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

vi.mock("@/lib/use-song-matches", () => ({
  useSongMatches: () => ({ matches: [], loading: false, error: "" }),
}));
vi.mock("@/lib/song-version-match", () => ({
  matchSongVersion: async () => [],
}));
afterEach(cleanup);

it("lets the database recheck a new title before creating it", async () => {
  const save = vi.fn().mockResolvedValue(undefined);
  render(<SongPicker setlistId="list" onSave={save} />);
  fireEvent.change(screen.getByLabelText("Song title"), {
    target: { value: "Grace" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Create a new song" }));
  fireEvent.click(screen.getByRole("button", { name: "Save song" }));
  await waitFor(() =>
    expect(save).toHaveBeenCalledWith({ title: "Grace", createNew: false }),
  );
});

it.each([false, true])("cancels without saving when title selected is %s", (selected) => {
  const save = vi.fn().mockResolvedValue(undefined);
  const cancel = vi.fn();
  render(<SongPicker setlistId="list" onSave={save} onCancel={cancel} />);
  const input = screen.getByPlaceholderText("Enter song title");
  if (selected) {
    fireEvent.change(input, { target: { value: "Grace" } });
    fireEvent.click(screen.getByRole("button", { name: "Create a new song" }));
  }
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(cancel).toHaveBeenCalledOnce();
  expect(save).not.toHaveBeenCalled();
});

it("keeps an explicitly chosen spelling for a new song", async () => {
  const save = vi.fn().mockResolvedValue(undefined);
  render(<SongPicker setlistId="list" onSave={save} />);
  fireEvent.change(screen.getByLabelText("Song title"), { target: { value: "i LOVE grace" } });
  fireEvent.click(screen.getByRole("button", { name: "Create a new song" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Keep my spelling" }));
  fireEvent.click(screen.getByRole("button", { name: "Save song" }));
  await waitFor(() => expect(save).toHaveBeenCalledWith({
    title: "i LOVE grace", createNew: false, titleSpellingOverride: true,
  }));
});
