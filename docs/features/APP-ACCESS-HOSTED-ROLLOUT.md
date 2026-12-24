# Application access hosted rollout

## Production evidence

The SongKeyFinder Supabase migration `202612310001` was applied and recorded in the migration
ledger. Render deployed commit `14ac118` on the existing song-key-finder-portfolio service.
The production ping returned `{"message":"ping"}`.

The existing Render allowlist was imported directly into Supabase without printing addresses.
The registry reported six active grants, exact import parity and one linked active admin.
The Data API hook was observed through a live HTTP probe. Registry enforcement is enabled,
and Render has `REQUIRE_SUPABASE_APP_ACCESS=true`. Temporary rollout variables were removed.
The legacy `AUTH_ALLOWED_EMAILS` remains in Render for rollback.

The hosted RLS policy fingerprint matched the baseline. Privileged-function fingerprints matched
except for the previously documented `admin_list_saved_songs` difference. A rollback-only
SQL check verified that an unapproved authenticated identity is rejected and bulletin reads remain
allowed by the hook. Real Google sign-in and a live admin UI session still need owner verification.

## Access and roles

Supabase stores application grants in a private registry. Verified Google identities bind grants
to Auth user IDs. Existing admin roles remain in `saved_song_admins`. Admins can grant, revoke,
restore and explicitly relink access in the Admin page. Revocation retains Auth accounts.
Future key-reviewer privileges and song approvals remain separate work.

The Data API hook covers privileged RPCs that bypass RLS. Existing table policies continue to
apply. Published bulletin reads remain public. Storage and Realtime require their own policies if
used. See [Supabase API security](https://supabase.com/docs/guides/api/securing-your-api).

## Recovery

Keep the legacy Render list securely available during the rollback window. Reconcile any grants
changed since import before restoring legacy access. Coordinate disabling registry enforcement
and restoring the previous Render configuration. The former Data API behavior may allow
unapproved signed-in users, so prefer fixing forward. Restore the previous hook setting only
when required. No Auth accounts should be deleted as part of this procedure.

## Operator tools

The staging import can run from Render with `APP_ACCESS_ROLLOUT_MODE=stage` and
`APP_ACCESS_PROJECT_REF` set to the verified project reference. It requires the existing
service-role key and legacy allowlist. Remove both temporary variables after checking the counts.
The `verify-hook` mode checks the live Data API hook using the publishable key. The startup
operation runs only when explicitly enabled and logs counts or a generic failure.

The SQL activation function checks the hook configuration, import fingerprint and linked admin.
The read-only preflight lives in `supabase/queries/app_access_rollout_preflight.sql`. Never
print credentials or private allowlist values.

## Local validation

PGlite 0.6.4 with simulated Auth tables and roles applied all 174 migrations. The isolated
validation checked claims, import, RLS, hook logic, admin restrictions, revocation and restoration.
Typecheck, build, security scan and focused access tests passed. Six existing Smart Fill and
song-selection UI test failures also reproduce on the unchanged baseline.
