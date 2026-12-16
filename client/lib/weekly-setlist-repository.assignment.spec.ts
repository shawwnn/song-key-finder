import { expect, it, vi } from "vitest";

const supabaseMocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase", () => ({ supabase: supabaseMocks }));

import { assignWeeklySetlistLeaders } from "./weekly-setlist-repository";

it("sends both roster leader assignments", async () => {
  supabaseMocks.rpc.mockResolvedValue({ error: null });
  await assignWeeklySetlistLeaders("setlist-1", "praise-member", "worship-member");
  expect(supabaseMocks.rpc).toHaveBeenCalledWith("admin_assign_setlist_leaders", {
    p_setlist_id: "setlist-1",
    p_praise_member_id: "praise-member",
    p_worship_member_id: "worship-member",
  });
});
