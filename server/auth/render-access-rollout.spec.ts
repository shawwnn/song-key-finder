import { expect, it, vi } from "vitest";
import { runRenderAccessRollout } from "./render-access-rollout";

const env = {
  APP_ACCESS_ROLLOUT_MODE: "stage",
  APP_ACCESS_PROJECT_REF: "example",
  VITE_SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "test-key",
  AUTH_ALLOWED_EMAILS: "Admin@example.com,member@example.com",
  VITE_SUPABASE_PUBLISHABLE_KEY: "public-test",
};
it("does nothing unless explicitly enabled and checks the target project", async () => {
  const request = vi.fn();
  expect(await runRenderAccessRollout({}, request)).toBeNull();
  expect(await runRenderAccessRollout({ ...env, APP_ACCESS_PROJECT_REF: "other" }, request)).toContain("failed");
  expect(request).not.toHaveBeenCalled();
});
it("imports the allowlist without returning personal data", async () => {
  const request = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ expected: 2, missing: 0, extra: 0, linked_admins: 1 }) });
  expect(await runRenderAccessRollout(env, request)).toBe("App access rollout: imported 2 grants, linked admins 1.");
  expect(JSON.parse(request.mock.calls[0][1].body)).toEqual({ p_emails: ["admin@example.com", "member@example.com"] });
});
it("requires an observed hook and fails closed on import mismatches", async () => {
  const request = vi.fn().mockResolvedValue({ ok: true, json: async () => false });
  expect(await runRenderAccessRollout({ ...env, APP_ACCESS_ROLLOUT_MODE: "verify-hook" }, request)).toContain("failed");
  request.mockResolvedValue({ ok: true, json: async () => ({ expected: 2, missing: 0, extra: 1, linked_admins: 1 }) });
  expect(await runRenderAccessRollout(env, request)).toContain("failed");
});
