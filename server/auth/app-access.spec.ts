import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), createClient: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));
import { checkAppAccess } from "./app-access";

beforeEach(() => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "public");
  vi.stubEnv("AUTH_ALLOWED_EMAILS", "approved@example.com");
  vi.stubEnv("REQUIRE_SUPABASE_APP_ACCESS", "false");
  mocks.createClient.mockReturnValue({ rpc: mocks.rpc });
});
afterEach(() => { vi.resetAllMocks(); vi.unstubAllEnvs(); });
const check = (email = "approved@example.com") => checkAppAccess("test-token", { email });

it("uses legacy access only while the registry is absent or staged", async () => {
  mocks.rpc.mockResolvedValue({ data: null, error: { code: "PGRST202" } });
  expect(await check()).toBe("allowed");
  expect(await check("other@example.com")).toBe("denied");
  mocks.rpc.mockResolvedValue({ data: { enforced: false, allowed: true }, error: null });
  expect(await check("other@example.com")).toBe("denied");
});

it("uses registry decisions after activation regardless of the legacy list", async () => {
  mocks.rpc.mockResolvedValue({ data: { enforced: true, allowed: false }, error: null });
  expect(await check()).toBe("denied");
  mocks.rpc.mockResolvedValue({ data: { enforced: true, allowed: true }, error: null });
  expect(await check("other@example.com")).toBe("allowed");
});

it("fails closed for errors, malformed replies and required but inactive registry", async () => {
  mocks.rpc.mockResolvedValue({ data: null, error: { code: "NETWORK" } });
  expect(await check()).toBe("unavailable");
  mocks.rpc.mockResolvedValue({ data: {}, error: null });
  expect(await check()).toBe("unavailable");
  vi.stubEnv("REQUIRE_SUPABASE_APP_ACCESS", "true");
  mocks.rpc.mockResolvedValue({ data: { enforced: false, allowed: true }, error: null });
  expect(await check()).toBe("unavailable");
  mocks.rpc.mockRejectedValue(new Error("offline"));
  expect(await check()).toBe("unavailable");
});
