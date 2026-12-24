// Run in a trusted operator environment against the intended Supabase project.
const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const token = process.env.APP_ACCESS_TEST_USER_JWT;
if (!url || !key || !token) {
  process.stderr.write("Supabase URL, publishable key and an approved test user JWT are required.\n");
  process.exit(1);
}
try {
  const response = await fetch(new URL("/rest/v1/rpc/app_access_hook_probe", url), {
    method: "POST",
    headers: { apikey: key, authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: "{}",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok || await response.json() !== true) throw new Error();
  process.stdout.write("Data API hook observed. Complete the access-path checks before activation.\n");
} catch {
  process.stderr.write("Data API hook was not verified. Check the target project and configuration.\n");
  process.exit(1);
}
