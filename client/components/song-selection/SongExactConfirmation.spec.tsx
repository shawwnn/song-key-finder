// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SongSelectionEditor } from "./SongSelectionEditor";
import { exampleMatch } from "./song-picker-fixtures";

vi.mock("@/lib/song-version-match", () => ({
  matchSongVersion: async () => [{ songId: "song", versionId: "v1" }],
}));
afterEach(cleanup);

it("asks before reusing an exact title, key and video match", async () => {
  const save = vi.fn().mockResolvedValue(undefined);
  render(
    <SongSelectionEditor
      setlistId="list"
      title="Amazing Grace"
      match={exampleMatch}
      matches={[exampleMatch]}
      onBack={() => {}}
      onSave={save}
    />,
  );
  fireEvent.change(screen.getByLabelText("YouTube link (optional)"), {
    target: { value: "https://youtu.be/abcdefghijk" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save song" }));
  const reuse = await screen.findByRole("button", {
    name: /Reuse Amazing Grace/,
  });
  expect(save).not.toHaveBeenCalled();
  fireEvent.click(reuse);
  await waitFor(() =>
    expect(save).toHaveBeenCalledWith({
      title: "Amazing Grace",
      songId: "song",
      versionId: "v1",
      key: "G",
      youtubeUrl: "https://www.youtube.com/watch?v=abcdefghijk",
    }),
  );
});
