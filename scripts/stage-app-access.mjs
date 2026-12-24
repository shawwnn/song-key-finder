import { spawnSync } from "node:child_process";

// Run from a trusted operator environment. Neither credentials nor addresses are printed.
const mode = process.argv[2] ?? "--compare";
if (!["--compare", "--stage", "--activate"].includes(mode) || process.argv.length > 3) {
  process.stderr.write("Use --compare, --stage or --activate.\n");
  process.exit(1);
}
const emails = [...new Set((process.env.AUTH_ALLOWED_EMAILS ?? "").split(",")
  .map((value) => value.trim().toLowerCase()).filter(Boolean))];
if (!emails.length || emails.some((email) => email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
  process.stderr.write("A valid AUTH_ALLOWED_EMAILS list is required.\n");
  process.exit(1);
}
let database;
try {
  database = new URL(process.env.DATABASE_URL);
  if (!["postgres:", "postgresql:"].includes(database.protocol) || !database.hostname || !database.pathname.slice(1)) throw new Error();
  if ([...database.searchParams.keys()].some((key) => !["sslmode", "sslrootcert"].includes(key))) throw new Error();
} catch {
  process.stderr.write("A PostgreSQL DATABASE_URL with optional sslmode and sslrootcert is required.\n");
  process.exit(1);
}

const literal = (value) => `convert_from(decode('${Buffer.from(value, "utf8").toString("hex")}', 'hex'), 'UTF8')`;
const values = emails.map((email) => `(${literal(email)})`).join(",");
const expected = `expected(email) as (values ${values})`;
const counts = `with ${expected} select json_build_object(
  'expected', (select count(*) from expected),
  'missing', (select count(*) from expected e left join private.app_access_grants g on g.email = e.email and g.active where g.email is null),
  'extra', (select count(*) from private.app_access_grants g left join expected e on e.email = g.email where g.active and e.email is null),
  'enforced', (select enforced from private.app_access_settings where singleton)
);`;
const stage = `do $$ begin
  if (select enforced from private.app_access_settings where singleton) then raise exception 'Already enforced'; end if;
end $$;
insert into private.app_access_grants (email) values ${values} on conflict (email) do nothing;
update private.app_access_settings set
  import_fingerprint = case when not exists (with ${expected}
    select 1 from expected e left join private.app_access_grants g on g.email = e.email and g.active where g.email is null)
    and not exists (with ${expected} select 1 from private.app_access_grants g
      left join expected e on e.email = g.email where g.active and e.email is null)
    then (select md5(string_agg(email, ',' order by email)) from private.app_access_grants where active)
    else null end,
  import_verified_at = now()
where singleton;`;
if (mode === "--activate" && process.env.APP_ACCESS_HOOK_VERIFIED !== "true") {
  process.stderr.write("Verify the hosted Data API hook before activation.\n");
  process.exit(1);
}
const activate = `do $$ begin
  if not exists (
    select 1 from pg_db_role_setting s join pg_roles r on r.oid = s.setrole
    cross join lateral unnest(s.setconfig) as setting
    where r.rolname = 'authenticator' and s.setdatabase = 0
      and setting = 'pgrst.db_pre_request=public.check_app_access_request'
  ) or exists (
    select 1 from pg_db_role_setting s join pg_roles r on r.oid = s.setrole
    cross join lateral unnest(s.setconfig) as setting
    where r.rolname = 'authenticator' and s.setdatabase <> 0
      and setting like 'pgrst.db_pre_request=%'
  ) then raise exception 'Unexpected Data API hook configuration'; end if;
  if exists (with ${expected} select 1 from expected e left join private.app_access_grants g on g.email = e.email and g.active where g.email is null)
    or exists (with ${expected} select 1 from private.app_access_grants g left join expected e on e.email = g.email where g.active and e.email is null)
    then raise exception 'Registry differs from legacy list'; end if;
  if not exists (select 1 from private.app_access_grants g join public.saved_song_admins a on a.user_id = g.user_id
    where g.active and g.claimed_at is not null and a.revoked_at is null and a.role = 'admin') then
    raise exception 'A linked active admin is required'; end if;
end $$;
select private.activate_app_access();`;
const sql = `begin;\ndo $$ begin perform 1 from private.app_access_settings where singleton for update; end $$;\nlock table private.app_access_grants in share row exclusive mode;\n${mode === "--stage" ? stage : mode === "--activate" ? activate : ""}\n${counts}\ncommit;`;
const env = { ...process.env,
  PGHOST: database.hostname, PGPORT: database.port || "5432", PGDATABASE: decodeURIComponent(database.pathname.slice(1)),
  PGUSER: decodeURIComponent(database.username), PGPASSWORD: decodeURIComponent(database.password),
  PGSSLMODE: database.searchParams.get("sslmode") || (["localhost", "127.0.0.1", "[::1]"].includes(database.hostname) ? "prefer" : "require"),
};
if (database.searchParams.has("sslrootcert")) env.PGSSLROOTCERT = database.searchParams.get("sslrootcert");
delete env.DATABASE_URL;
delete env.AUTH_ALLOWED_EMAILS;
const result = spawnSync("psql", ["-X", "-q", "-t", "-A", "-v", "ON_ERROR_STOP=1"], {
  input: sql, encoding: "utf8", env, maxBuffer: 1024 * 1024,
});
if (result.error || result.status !== 0) {
  process.stderr.write("Access registry operation failed. Check psql, database connectivity, migration state and admin linkage in a trusted session.\n");
  process.exit(1);
}
try {
  const summary = JSON.parse(result.stdout.trim());
  process.stdout.write(`${mode}: ${JSON.stringify(summary)}\n`);
  if (summary.missing || summary.extra) process.exitCode = 1;
} catch {
  process.stderr.write("Could not read the access registry summary.\n");
  process.exitCode = 1;
}
