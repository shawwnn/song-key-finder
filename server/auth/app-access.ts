import { createClient, type User } from "@supabase/supabase-js";
import { allowedEmails, isAllowedEmail } from "./access-policy";
import { authServiceFetch } from "./service-fetch";

export type AppAccessDecision = "allowed" | "denied" | "unavailable";

// The database chooses the migration mode. The legacy list remains authoritative until activation.
export async function checkAppAccess(token: string, user: Pick<User, "email">): Promise<AppAccessDecision> {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return "unavailable";
  try {
    const client = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { headers: { Authorization: `Bearer ${token}` }, fetch: authServiceFetch },
    });
    const { data, error } = await client.rpc("claim_app_access");
    const requireRegistry = process.env.REQUIRE_SUPABASE_APP_ACCESS === "true";
    if (requireRegistry && (error || !data?.enforced)) return "unavailable";
    if (error && error.code !== "PGRST202") return "unavailable";
    if (!error) {
      if (!data || typeof data.enforced !== "boolean" || typeof data.allowed !== "boolean") return "unavailable";
      if (data.enforced) return data.allowed ? "allowed" : "denied";
    }
    if (!allowedEmails().size) return "unavailable";
    return isAllowedEmail(user.email) ? "allowed" : "denied";
  } catch {
    return "unavailable";
  }
}
