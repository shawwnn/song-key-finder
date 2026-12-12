import { expect, it, vi } from "vitest";

const supabaseMocks = vi.hoisted(() => ({
  auth: { getUser: vi.fn() },
  from: vi.fn(),
}));
vi.mock("@/lib/supabase", () => ({ supabase: supabaseMocks }));

import { readWeeklySetlist } from "./weekly-setlist-repository";

it("keeps signed-out visitors on the sample week", async () => {
  supabaseMocks.auth.getUser.mockResolvedValue({ data: { user: null } });
  expect(await readWeeklySetlist()).toBeNull();
  expect(supabaseMocks.from).not.toHaveBeenCalled();
});
