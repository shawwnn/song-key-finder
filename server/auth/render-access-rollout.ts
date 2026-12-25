// Optional production operator task. Never logs credentials or email addresses.
export async function runRenderAccessRollout(
  env: NodeJS.ProcessEnv = process.env,
  request: typeof fetch = fetch,
): Promise<string | null> {
  const mode = env.APP_ACCESS_ROLLOUT_MODE;
  if (!mode) return null;
  try {
    const ref = env.APP_ACCESS_PROJECT_REF;
    const url = env.VITE_SUPABASE_URL;
    if (!["stage", "verify-hook"].includes(mode) || !ref || !url ||
        new URL(url).origin !== `https://${ref}.supabase.co`) throw new Error();
    const headers: Record<string, string> = { "content-type": "application/json" };
    let body = "{}";
    let endpoint = "app_access_hook_probe";
    if (mode === "stage") {
      const key = env.SUPABASE_SERVICE_ROLE_KEY;
      const emails = [...new Set((env.AUTH_ALLOWED_EMAILS ?? "").split(",")
        .map((email) => email.trim().toLowerCase()).filter(Boolean))];
      if (!key || !emails.length || emails.length > 1000 ||
          emails.some((email) => email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) throw new Error();
      headers.apikey = key;
      headers.authorization = `Bearer ${key}`;
      body = JSON.stringify({ p_emails: emails });
      endpoint = "stage_app_access";
    } else {
      if (!env.VITE_SUPABASE_PUBLISHABLE_KEY) throw new Error();
      headers.apikey = env.VITE_SUPABASE_PUBLISHABLE_KEY;
    }
    const response = await request(new URL(`/rest/v1/rpc/${endpoint}`, url), {
      method: "POST", headers, body, redirect: "error", signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw new Error();
    const result = await response.json();
    if (mode === "verify-hook") {
      if (result !== true) throw new Error();
      return "App access rollout: Data API hook verified.";
    }
    const expected = new Set((env.AUTH_ALLOWED_EMAILS ?? "").split(",")
      .map((email) => email.trim().toLowerCase()).filter(Boolean)).size;
    if (result.expected !== expected || result.missing !== 0 || result.extra !== 0 ||
        !Number.isInteger(result.linked_admins) || result.linked_admins < 1) throw new Error();
    return `App access rollout: imported ${expected} grants, linked admins ${result.linked_admins}.`;
  } catch {
    return "App access rollout: operation failed; check configuration and parity before activation.";
  }
}
