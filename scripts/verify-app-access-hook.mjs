// Run while staged in a trusted operator environment. No credentials are printed.
const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) {
  process.stderr.write("Supabase URL and publishable key are required.\n");
  process.exit(1);
}
try {
  const response = await fetch(new URL("/rest/v1/rpc/app_access_hook_probe", url), {
    method: "POST",
    headers: { apikey: key, "content-type": "application/json" },
    body: "{}",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok || await response.json() !== true) throw new Error();
  process.stdout.write("Data API hook observed.\n");
} catch {
  process.stderr.write("Data API hook was not verified.\n");
  process.exit(1);
}
