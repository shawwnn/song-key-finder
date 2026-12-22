# Flexible service setlists

Admins can create a separate setlist for a service date and type. Sunday celebration is the default. The weekly page opens the active Sunday setlist and provides a browser for current and upcoming services across all dates.

## Service types

Sunday celebration, Devotional, Midweek service, Church anniversary, GIMIK anniversary, Convention, Thanksgiving, Declaration night, and Others are available. Others requires a custom label of up to 100 characters.

## Using the feature

1. Open Admin and choose the team, date, and service type.
2. Select **Create setlist**. The app opens the new setlist for editing.
3. Add leaders and songs in the setlist editor.
4. Use **Select service date** to reopen an active saved service. On the setlist page, **Previous** and **Next** move between actual saved services, including earlier services, and skip empty dates. Services appear in date order from today onward, using Philippine time. Select **Load more services** for later pages. Use **View history** to find older active setlists. The service name appears as the large page heading.

Only admins can create services. Approved users can edit additional services in the active service week. Admins can edit additional services outside that week. Sunday editing retains its existing rules. The active Sunday rolls over at 11 p.m. Philippine time each Sunday.

## Access and storage

Creation uses the authenticated Express endpoint and a server-only database function that checks the admin role and records creation in setlist history. Service metadata is stored on `setlists`.

There can be one **active** setlist per team and date. Archived setlists remain in the database for audit history and do not reserve the date. Creating a second active setlist for the same team and date returns `SERVICE_DATE_IN_USE`. Open the existing setlist from the browser instead.

## Migrations and rollout

Apply these migrations in order before deploying the corresponding application code.

1. [Service metadata](../../supabase/migrations/202612220001_flexible_service_setlists.sql) adds the type and custom label.
2. [Audited access](../../supabase/migrations/202612220002_shared_service_setlist_access.sql) adds server-only creation and service editing rules.
3. [Archived date reuse](../../supabase/migrations/202612220003_reuse_archived_service_dates.sql) replaces the team/date index with an active-only unique index and updates Sunday creation to ignore archived rows.

All three were applied to the configured Supabase project through the SQL editor on 2026-12-22. The project reported no CLI migration-history table. Check the target schema before applying a migration to another environment. These SQL files are not automatically replayed by the application.

## Troubleshooting

- **An active setlist already exists** — browse current and upcoming services or use history for an earlier date. A second active setlist is blocked.
- **A deleted setlist used to block creation** — migration 003 allows a new active record while retaining the archived record. Verify the index has `WHERE (deleted_at IS NULL)` using the query below.
- **A future date is missing** — the browser lists active saved setlists only. An archived setlist is excluded. An admin can create a new active setlist for that team and date while the archived record remains available for audit.
- **Access denied** — confirm the signed-in account has the existing admin role and is on the application access list.
- **Setlists are unavailable** — check the Render web service deployment, server-side Supabase configuration, and API routing. The service role key must remain server-side.

```sql
select indexdef
from pg_indexes
where schemaname = 'public'
  and indexname = 'setlists_team_service_date_key';
```

## Verification

Run `pnpm typecheck`, `pnpm test`, and `pnpm build`. The SQL regression test [archived service dates](../../supabase/tests/archived_service_dates.sql) is intended for an isolated database after migrations and rolls back its fixtures.

For a browser check, create an additional service as an admin, reopen it, and confirm its songs persist. Verify a non-admin cannot create a service. Check that an archived date can be reused and an active duplicate is rejected.
