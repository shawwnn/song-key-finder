// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import * as ui from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SongSelectionEditor } from "./SongSelectionEditor";

vi.mock("@/lib/song-leader-repository", () => ({
  readSongLeaderOptions: async () => [
    {
      member_id: "m",
      display_name: "Maria",
      praise_suggested: false,
      worship_suggested: true,
    },
  ],
}));
vi.mock("@/lib/song-version-match", () => ({
  matchSongVersion: async () => [],
}));
afterEach(ui.cleanup);

it("includes the selected weekly leader when saving a song", async () => {
  const save = vi.fn().mockResolvedValue(undefined);
  ui.render(
    <SongSelectionEditor
      setlistId="list"
      section="worship"
      title="Grace"
      matches={[]}
      onBack={vi.fn()}
      onSave={save}
    />,
  );
  const select = ui.screen.getByRole("combobox", { name: /Song Leader/ });
  await ui.waitFor(() => expect(select).toBeEnabled());
  ui.fireEvent.change(select, { target: { value: "m" } });
  ui.fireEvent.click(ui.screen.getByRole("button", { name: "Save song" }));
  await ui.waitFor(() =>
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Grace",
        leader: { source: "manual", memberId: "m" },
      }),
    ),
  );
});

it("saves the suggested section leader without requiring a selection", async () => {
  const save = vi.fn().mockResolvedValue(undefined);
  ui.render(
    <SongSelectionEditor setlistId="list" section="worship" title="Grace" matches={[]}
      onBack={vi.fn()} onSave={save} />,
  );
  await ui.screen.findByText("Section suggestion · Maria");
  ui.fireEvent.click(ui.screen.getByRole("button", { name: "Save song" }));
  await ui.waitFor(() => expect(save).toHaveBeenCalledWith(expect.objectContaining({
    title: "Grace", leader: { source: "suggested", memberId: null },
  })));
});
