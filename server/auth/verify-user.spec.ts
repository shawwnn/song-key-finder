import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ getUser: vi.fn(), rpc: vi.fn(), createClient: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));
import { verifyRequestUser } from "./verify-user";

beforeEach(() => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "public-test");
  vi.stubEnv("REQUIRE_SUPABASE_APP_ACCESS", "true");
  mocks.createClient.mockReturnValue({ auth: { getUser: mocks.getUser }, rpc: mocks.rpc });
});
afterEach(() => { vi.resetAllMocks(); vi.unstubAllEnvs(); });

const request = { header: () => "Bearer test-token" } as never;

it("distinguishes an upstream outage from an invalid session", async () => {
  mocks.getUser.mockResolvedValueOnce({ data: { user: null }, error: { status: 503 } });
  expect(await verifyRequestUser(request)).toEqual({ status: "unavailable" });
  mocks.getUser.mockResolvedValueOnce({ data: { user: null }, error: { status: 401 } });
  expect(await verifyRequestUser(request)).toEqual({ status: "invalid" });
  mocks.getUser.mockRejectedValueOnce(new Error("private upstream detail"));
  expect(await verifyRequestUser(request)).toEqual({ status: "unavailable" });
});

it("requires the access registry to approve the verified identity", async () => {
  mocks.getUser.mockResolvedValue({ data: { user: { id: "user", email: "test@example.com" } }, error: null });
  mocks.rpc.mockResolvedValueOnce({ data: { enforced: true, allowed: false }, error: null });
  expect(await verifyRequestUser(request)).toEqual({ status: "forbidden" });
  mocks.rpc.mockResolvedValueOnce({ data: { enforced: true, allowed: true }, error: null });
  expect(await verifyRequestUser(request)).toEqual({ status: "authenticated", user: { id: "user", email: "test@example.com" } });
});
