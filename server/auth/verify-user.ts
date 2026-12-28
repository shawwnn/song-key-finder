import { createClient, type User } from "@supabase/supabase-js";
import type { Request } from "express";
import { checkAppAccess } from "./app-access";
import { authServiceFetch, isAuthServiceUnavailable } from "./service-fetch";

export type AuthenticatedUser = Pick<User, "id" | "email">;

export type UserVerification =
  | { status: "anonymous" }
  | { status: "authenticated"; user: AuthenticatedUser }
  | { status: "invalid" }
  | { status: "forbidden" }
  | { status: "unavailable" };

export async function verifyRequestUser(
  req: Request,
): Promise<UserVerification> {
  const authorization =
    typeof req.header === "function" ? req.header("authorization") : undefined;
  if (!authorization) return { status: "anonymous" };
  if (!authorization.startsWith("Bearer ")) return { status: "invalid" };

  const token = authorization.slice(7).trim();
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!token || !url || !key) return { status: "invalid" };

  try {
    const supabase = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { fetch: authServiceFetch },
    });
    const { data, error } = await supabase.auth.getUser(token);
    if (error) return { status: isAuthServiceUnavailable(error) ? "unavailable" : "invalid" };
    if (!data.user?.id) return { status: "invalid" };
    const access = await checkAppAccess(token, data.user);
    if (access === "denied") return { status: "forbidden" };
    if (access === "unavailable") return { status: "unavailable" };
    return {
      status: "authenticated",
      user: { id: data.user.id, email: data.user.email },
    };
  } catch {
    return { status: "unavailable" };
  }
}
