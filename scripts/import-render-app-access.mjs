// Run inside the existing Render service. Values remain in its environment and Supabase.
const url = process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ref = process.env.EXPECTED_SUPABASE_PROJECT_REF;
const emails = [...new Set((process.env.AUTH_ALLOWED_EMAILS ?? "").split(",")
  .map((email) => email.trim().toLowerCase()).filter(Boolean))];
try {
  if (!url || !key || !ref || new URL(url).hostname !== `${ref}.supabase.co` ||
      !emails.length || emails.length > 1000 ||
      emails.some((email) => email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) throw new Error();
  const response = await fetch(new URL("/rest/v1/rpc/stage_app_access", url), {
    method: "POST",
    headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ p_emails: emails }),
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error();
  const summary = await response.json();
  if (summary.expected !== emails.length || summary.missing !== 0 || summary.extra !== 0) throw new Error();
  process.stdout.write(JSON.stringify({
    expected: summary.expected, missing: summary.missing, extra: summary.extra, linked_admins: summary.linked_admins,
  }) + "\n");
  if (!summary.linked_admins) process.exitCode = 1;
} catch {
  process.stderr.write("Import or parity check failed. No email values were printed.\n");
  process.exitCode = 1;
}
