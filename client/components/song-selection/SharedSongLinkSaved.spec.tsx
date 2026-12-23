// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SharedSongPicker } from "./SharedSongPicker";

const mocks = vi.hoisted(() => ({ submit: vi.fn().mockResolvedValue(undefined) }));
vi.mock("@/lib/use-shared-song-mutation", () => ({
  useSharedSongMutation: () => ({ submit: mocks.submit }),
}));
vi.mock("./SongPicker", () => ({
  SongPicker: ({ onSave }: { onSave: (value: unknown) => void }) =>
    <button onClick={() => onSave({ title: "Song", youtubeUrl: "https://youtu.be/abcdefghijk" })}>Save</button>,
}));
vi.mock("./SharedSongWarning", () => ({ SharedSongWarning: () => null }));
afterEach(cleanup);

it.each([
  ["https://youtu.be/dQw4w9WgXcQ", true],
  ["https://youtu.be/abcdefghijk", false],
])("requests analysis only when the saved link changes", async (url, changed) => {
  const onLinkSaved = vi.fn();
  const onClose = vi.fn();
  render(<SharedSongPicker setlistId="list" section="praise" position={1}
    song={{ songId: "song", title: "Song", youtubeUrl: url }} onSaved={vi.fn()}
    onLinkSaved={onLinkSaved} onClose={onClose} />);
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(onLinkSaved).toHaveBeenCalledTimes(changed ? 1 : 0);
});
