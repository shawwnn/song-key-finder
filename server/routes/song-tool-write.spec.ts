import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ verify: vi.fn(), rpc: vi.fn(), client: vi.fn() }));
vi.mock("../auth/verify-user", () => ({ verifyRequestUser: mocks.verify }));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.client }));
import { writeSongTool } from "./song-tool-write";

const actor = "00000000-0000-4000-8000-000000000001";
const id = "00000000-0000-4000-8000-000000000006";
const body = {
  action: "save", section: "praise", position: 1, selection: { title: "Grace" },
  expectedItem: null, expectedVersion: null, source: null, leader: null, confirmed: false,
};
async function call(input: unknown = body) {
  const res = { status: vi.fn(), json: vi.fn(), headersSent: false };
  res.status.mockReturnValue(res);
  await writeSongTool({ params: { id }, body: input } as any, res as any, vi.fn());
  return res;
}
beforeEach(() => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "public-test");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "server-test");
  vi.stubEnv("AUTH_ALLOWED_EMAILS", "approved@example.com");
  mocks.verify.mockResolvedValue({ status: "authenticated", user: { id: actor, email: "approved@example.com" } });
  mocks.client.mockReturnValue({ rpc: mocks.rpc });
  mocks.rpc.mockResolvedValue({ data: { status: "saved" }, error: null });
});
afterEach(() => { vi.clearAllMocks(); vi.unstubAllEnvs(); });

it("uses the verified actor and rejects client-supplied actors", async () => {
  await call();
  expect(mocks.rpc).toHaveBeenCalledWith("save_shared_setlist_song", expect.objectContaining({
    p_actor: actor, p_list: id, p_selection: { title: "Grace" },
  }));
  mocks.rpc.mockClear();
  expect((await call({ ...body, actor: id })).status).toHaveBeenCalledWith(400);
  expect(mocks.rpc).not.toHaveBeenCalled();
});

it("blocks unapproved accounts before accessing the database", async () => {
  mocks.verify.mockResolvedValue({ status: "authenticated", user: { id: actor, email: "other@example.com" } });
  expect((await call()).status).toHaveBeenCalledWith(403);
  expect(mocks.rpc).not.toHaveBeenCalled();
});

it("removes only the identified slot and version", async () => {
  await call({ action: "remove", item: id, version: null, confirmed: false });
  expect(mocks.rpc).toHaveBeenCalledWith("remove_shared_song_slot", {
    p_actor: actor, p_list: id, p_item: id, p_version: null, p_confirmed: false,
  });
});
