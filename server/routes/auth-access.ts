import { createClient } from "@supabase/supabase-js";
import type { RequestHandler } from "express";

import type { AuthAccessResponse } from "@shared/api";
import { allowedEmails, isAllowedEmail } from "../auth/access-policy";

export const handleAuthAccess: RequestHandler = async (req, res) => {
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const authorization = req.header("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7).trim()
    : "";

  const respond = (status: number, code: AuthAccessResponse["code"]) => {
    res
      .status(status)
      .json({ allowed: false, code } satisfies AuthAccessResponse);
  };
  if (!supabaseUrl || !supabaseKey || allowedEmails().size === 0) {
    respond(503, "AUTH_NOT_CONFIGURED");
    return;
  }
  if (!token) {
    respond(401, "AUTH_UNAUTHORIZED");
    return;
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data, error } = await supabase.auth.getUser(token);
    if (error) {
      if (
        error.name === "AuthRetryableFetchError" ||
        error.status === 0 ||
        error.status === 408 ||
        error.status === 429 ||
        (error.status ?? 0) >= 500
      ) {
        respond(503, "AUTH_UNAVAILABLE");
      } else {
        respond(401, "AUTH_UNAUTHORIZED");
      }
      return;
    }
    if (!data.user?.email) {
      respond(401, "AUTH_UNAUTHORIZED");
      return;
    }
    if (!isAllowedEmail(data.user.email)) {
      respond(403, "AUTH_FORBIDDEN");
      return;
    }
    res.status(200).json({ allowed: true } satisfies AuthAccessResponse);
  } catch {
    respond(503, "AUTH_UNAVAILABLE");
  }
};
