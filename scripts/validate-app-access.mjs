import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

// Install PGlite outside the project and provide its module path for this isolated rehearsal.
const { PGlite } = await import(process.env.PGLITE_MODULE_PATH || "@electric-sql/pglite");
const db = new PGlite();
const migrations = fileURLToPath(new URL("../supabase/migrations/", import.meta.url));
const admin = "11111111-1111-4111-8111-111111111111";
const member = "22222222-2222-4222-8222-222222222222";
const outsider = "33333333-3333-4333-8333-333333333333";
async function query(sql, params = []) { return (await db.query(sql, params)).rows; }
async function scalar(sql, params = []) { return Object.values((await query(sql, params))[0])[0]; }
async function user(id, role = "authenticated") {
  await db.exec("reset role");
  await query("select set_config('request.jwt.claim.sub', $1, false), set_config('request.jwt.claim.role', $2, false)", [id, role]);
  await db.exec("set role authenticated");
}
async function request(path, method) {
  await query("select set_config('request.path', $1, false), set_config('request.method', $2, false)", [path, method]);
}
async function denied(sql, params = []) {
  await assert.rejects(() => query(sql, params), (error) => error.code === "42501");
}
try {
  await db.exec("create role anon; create role authenticated; create role service_role bypassrls;" +
    "create schema auth; create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz, raw_user_meta_data jsonb);" +
    "create table auth.identities(user_id uuid references auth.users(id) on delete cascade, provider text, identity_data jsonb);" +
    "create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;" +
    "create function auth.role() returns text language sql stable as $$ select nullif(current_setting('request.jwt.claim.role', true), '') $$;" +
    "grant usage on schema auth to anon, authenticated, service_role;");
  const files = (await readdir(migrations)).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    try { await db.exec(await readFile(migrations + "/" + file, "utf8")); }
    catch (error) { throw new Error("Migration failed: " + file, { cause: error }); }
  }
  for (const [id, email] of [[admin, "admin@example.com"], [member, "member@example.com"], [outsider, "other@example.com"]]) {
    await query("insert into auth.users(id,email,email_confirmed_at) values ($1,$2,now())", [id,email]);
    await query("insert into auth.identities(user_id,provider,identity_data) values ($1,'google',$2::jsonb)",
      [id, JSON.stringify({ email, email_verified: id !== outsider })]);
  }
  await query("insert into public.saved_song_admins(user_id) values ($1)", [admin]);
  await query("select set_config('request.jwt.claim.role', 'service_role', false)");
  const staged = await scalar("select public.stage_app_access(array['Admin@example.com','member@example.com'])");
  assert.deepEqual(staged, { expected: 2, missing: 0, extra: 0, linked_admins: 1 });
  await query("select set_config('request.jwt.claim.role', 'authenticated', false)");
  await query("insert into public.saved_songs(user_id,song_title,key_tonic,mode) values ($1,'Fixture','G','Major')", [member]);
  await user(admin);
  assert.deepEqual(await scalar("select public.claim_app_access()"), { enforced: false, allowed: true });
  await user(member);
  assert.deepEqual(await scalar("select public.claim_app_access()"), { enforced: false, allowed: true });
  await db.exec("reset role");
  await assert.rejects(() => query("select private.activate_app_access()"));
  await db.exec("create role authenticator; alter role authenticator set pgrst.db_pre_request = 'public.check_app_access_request';");
  await query("select private.activate_app_access()");
  await user(member);
  await request("/saved_songs", "GET");
  await db.exec("begin");
  await query("select public.check_app_access_request()");
  assert.equal(await scalar("select public.app_access_hook_probe()"), true);
  await db.exec("commit");
  assert.equal(await scalar("select count(*)::int from public.saved_songs"), 1);
  await denied("select * from public.admin_list_app_access()");
  await user(outsider);
  await request("/rpc/claim_app_access", "POST");
  await query("select public.check_app_access_request()");
  assert.deepEqual(await scalar("select public.claim_app_access()"), { enforced: true, allowed: false });
  await request("/rpc/admin_read_team_song_recency", "POST");
  await denied("select public.check_app_access_request()");
  assert.equal(await scalar("select count(*)::int from public.saved_songs"), 0);
  await request("/bulletin_entries", "GET");
  await query("select public.check_app_access_request()");
  await user(admin);
  await query("select public.admin_set_app_access('member@example.com', false)");
  await assert.rejects(() => query("select public.admin_set_app_access('admin@example.com', false)"));
  await user(member);
  await request("/saved_songs", "GET");
  await denied("select public.check_app_access_request()");
  assert.equal(await scalar("select count(*)::int from public.saved_songs"), 0);
  await user(admin);
  await query("select public.admin_set_app_access('member@example.com', true)");
  await user(member);
  await query("select public.check_app_access_request()");
  await db.exec("reset role");
  await query("select set_config('request.jwt.claim.role', 'anon', false)");
  await request("/rpc/admin_list_app_access", "POST");
  await denied("select public.check_app_access_request()");
  await request("/bulletin_entries", "GET");
  await query("select public.check_app_access_request()");
  console.log("Passed isolated registry, RLS, hook, claim, admin, revocation and restoration checks across", files.length, "migrations.");
} finally { await db.close(); }
