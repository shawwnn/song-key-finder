// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import * as ui from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SongLeaderCorrectionForm } from "./SongLeaderCorrectionForm";

const correct = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
vi.mock("@/lib/admin-song-leaders", () => ({
  correctAdminSongLeader: correct,
}));
vi.mock("@/lib/weekly-setlist-repository", () => ({
  listWeeklySetlistCorrectionMembers: async () => [{ id: "m", name: "Maria" }],
}));
afterEach(() => {
  ui.cleanup();
  vi.clearAllMocks();
});

it("saves a reviewed historical leader from the team roster", async () => {
  const slot = {
    item_id: "item",
    setlist_id: "list",
    service_date: "2026-01-01",
    team: "A",
    section: "praise",
    slot_position: 1,
    title: "Grace",
    leader_id: null,
    leader_name: null,
  };
  const saved = vi.fn();
  ui.render(<SongLeaderCorrectionForm slot={slot} onSaved={saved} />);
  const button = ui.screen.getByRole("button", { name: "Save correction" });
  await ui.waitFor(() => expect(button).toBeEnabled());
  ui.fireEvent.change(ui.screen.getByRole("combobox"), {
    target: { value: "m" },
  });
  ui.fireEvent.click(button);
  await ui.waitFor(() => expect(correct).toHaveBeenCalledWith(slot, "m", ""));
  await ui.waitFor(() => expect(saved).toHaveBeenCalled());
});
