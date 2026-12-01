import { createClient } from "@supabase/supabase-js";
import type { RequestHandler } from "express";

import type { AuthAccessResponse } from "@shared/api";

function allowedEmails(): Set<string> {
  return new Set(
    (process.env.AUTH_ALLOWED_EMAILS ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

export const handleAuthAccess: RequestHandler = async (req, res) => {
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const authorization = req.header("authorization");
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : "";

  if (!supabaseUrl || !supabaseKey || allowedEmails().size === 0) {
    const response: AuthAccessResponse = { allowed: false, code: "AUTH_NOT_CONFIGURED" };
    res.status(503).json(response);
    return;
  }

  if (!token) {
    const response: AuthAccessResponse = { allowed: false, code: "AUTH_UNAUTHORIZED" };
    res.status(401).json(response);
    return;
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user?.email) {
    const response: AuthAccessResponse = { allowed: false, code: "AUTH_UNAUTHORIZED" };
    res.status(401).json(response);
    return;
  }

  const allowed = allowedEmails().has(data.user.email.trim().toLowerCase());
  const response: AuthAccessResponse = allowed
    ? { allowed: true }
    : { allowed: false, code: "AUTH_FORBIDDEN" };
  res.status(allowed ? 200 : 403).json(response);
};
