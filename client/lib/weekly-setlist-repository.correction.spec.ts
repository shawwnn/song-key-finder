import { expect, it, vi } from "vitest";

const supabaseMocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase", () => ({ supabase: supabaseMocks }));

import {
  applyWeeklySetlistCorrection,
  applyWeeklySetlistIdentityCorrection,
} from "./weekly-setlist-repository";

it("sends post-service correction values and notes", async () => {
  supabaseMocks.rpc.mockResolvedValue({ error: null });
  await applyWeeklySetlistCorrection({
    setlistId: "setlist-1",
    section: "praise",
    position: 1,
    field: "key",
    previousValue: "G",
    nextValue: "A",
    note: "Musician changed the key at rehearsal.",
  });
  await applyWeeklySetlistIdentityCorrection({
    setlistId: "setlist-1",
    section: "worship",
    position: 2,
    field: "singer",
    previousValue: "Rara",
    nextValue: "Ronald",
    nextId: "member-2",
  });
  expect(supabaseMocks.rpc).toHaveBeenNthCalledWith(1, "admin_apply_setlist_item_correction", {
    p_setlist_id: "setlist-1", p_section: "praise", p_position: 1, p_field: "key",
    p_previous_value: "G", p_next_value: "A", p_note: "Musician changed the key at rehearsal.",
  });
  expect(supabaseMocks.rpc).toHaveBeenNthCalledWith(2, "admin_apply_setlist_identity_correction", {
    p_setlist_id: "setlist-1", p_section: "worship", p_position: 2, p_field: "singer",
    p_previous_value: "Rara", p_next_value: "Ronald", p_next_id: "member-2", p_note: null,
  });
});
