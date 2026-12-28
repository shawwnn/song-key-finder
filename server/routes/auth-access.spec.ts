import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ getUser: vi.fn(), createClient: vi.fn(), rpc: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));
import { handleAuthAccess } from "./auth-access";

beforeEach(() => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "public-test");
  vi.stubEnv("AUTH_ALLOWED_EMAILS", "approved@example.com");
  mocks.createClient.mockReturnValue({ auth: { getUser: mocks.getUser }, rpc: mocks.rpc });
  mocks.rpc.mockResolvedValue({ data: null, error: { code: "PGRST202" } });
});
afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});

async function call(token = "Bearer test-token") {
  const res = { status: vi.fn(), json: vi.fn(), setHeader: vi.fn() };
  res.status.mockReturnValue(res);
  await handleAuthAccess({ header: () => token } as any, res as any, vi.fn());
  return res;
}

describe("auth access", () => {
  it("returns a safe unavailable response for upstream failures", async () => {
    mocks.getUser.mockResolvedValueOnce({
      data: { user: null },
      error: { name: "AuthRetryableFetchError", status: 503 },
    });
    expect((await call()).json).toHaveBeenCalledWith({
      allowed: false,
      code: "AUTH_UNAVAILABLE",
    });
    mocks.getUser.mockRejectedValueOnce(new Error("private upstream detail"));
    const res = await call();
    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json).toHaveBeenCalledWith({
      allowed: false,
      code: "AUTH_UNAVAILABLE",
    });
    expect(res.setHeader).toHaveBeenCalledWith("Cache-Control", "no-store");
  });

  it("distinguishes invalid sessions, denied accounts and approved users", async () => {
    mocks.getUser.mockResolvedValueOnce({
      data: { user: null },
      error: { status: 401 },
    });
    expect((await call()).status).toHaveBeenCalledWith(401);
    mocks.getUser.mockResolvedValueOnce({
      data: { user: { email: "other@example.com" } },
      error: null,
    });
    expect((await call()).json).toHaveBeenCalledWith({
      allowed: false,
      code: "AUTH_FORBIDDEN",
    });
    mocks.getUser.mockResolvedValueOnce({
      data: { user: { email: "Approved@example.com" } },
      error: null,
    });
    expect((await call()).json).toHaveBeenCalledWith({ allowed: true });
  });

  it("fails closed when configuration or authorization is missing", async () => {
    expect((await call("")).status).toHaveBeenCalledWith(401);
    vi.stubEnv("AUTH_ALLOWED_EMAILS", "");
    mocks.getUser.mockResolvedValueOnce({ data: { user: { email: "approved@example.com" } }, error: null });
    expect((await call()).json).toHaveBeenCalledWith({ allowed: false, code: "AUTH_UNAVAILABLE" });
  });
});
