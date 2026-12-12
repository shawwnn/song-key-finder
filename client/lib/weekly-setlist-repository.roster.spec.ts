import { expect, it, vi } from "vitest";

const supabaseMocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase", () => ({ supabase: supabaseMocks }));

import { saveWeeklySetlistRosterMember } from "./weekly-setlist-repository";

it("links a roster member through the approved account email", async () => {
  supabaseMocks.rpc.mockResolvedValue({ error: null });
  await saveWeeklySetlistRosterMember({
    teamId: "team-1",
    displayName: "Rara",
    authEmail: " Varafonzel@gmail.com ",
  });
  expect(supabaseMocks.rpc).toHaveBeenCalledWith(
    "admin_save_setlist_roster_member_by_email",
    {
      p_team_id: "team-1",
      p_member_id: null,
      p_display_name: "Rara",
      p_auth_email: "Varafonzel@gmail.com",
    },
  );
});
