# Song schema audit — priority gate

Status: static review and local synthetic permission replay complete. Hosted schema and real-data verification remain pending. No hosted database changes were made.

## Scope

Review shared songs, setlists, roster, repertoire, correction history and personal saves before designing a uniqueness migration. The audit covers the repository's migration definitions, not the deployed database's current state.

## Findings

| Priority | Finding | Evidence | Recommended action |
| --- | --- | --- | --- |
| High | Team members have direct update access to setlist items. The update policy checks team visibility and permits changes to song, key, URL and `entered_by` without the admin correction RPC or its audit record. | [Write grants and policies](../../supabase/migrations/202612110001_allow_weekly_setlist_writes.sql), [admin correction RPC](../../supabase/migrations/202612120005_support_roster_identity_corrections.sql) | Verify with non-admin and cross-team test identities. Define protected planning and correction paths, then restrict direct writes when replacements are ready. |
| High | Any authenticated user can insert a shared song. The client checks then inserts in separate requests, allowing races and orphaned catalog rows. | [Write policies](../../supabase/migrations/202612110001_allow_weekly_setlist_writes.sql), [client save](../../client/lib/weekly-setlist-repository.ts) | Use an authorized atomic save operation with retry and concurrency safeguards. Restrict direct catalog inserts after the replacement is ready. |
| High | Personal saves grant direct update/delete to admins. These writes can bypass the admin-operation audit RPCs. | [Admin RLS](../../supabase/migrations/202612030001_add_admin_saved_song_access.sql), [admin operations](../../supabase/migrations/202612030002_add_admin_saved_song_operations.sql) | Verify whether all admin changes must be audited. If so, constrain direct admin writes while retaining owner access and protected admin operations. |
| Medium | Song titles are not unique, and a title lookup chooses one ID. Different compositions can share a title. | [Catalog](../../supabase/migrations/202612100001_create_song_catalog.sql), [client save](../../client/lib/weekly-setlist-repository.ts) | Keep stable IDs and explicit matching. Never auto-group existing titles. |
| Medium | A service has unique positions, but no database rule prevents the same song appearing twice. Corrections can also change the song. | [Setlist schema](../../supabase/migrations/202612100002_create_weekly_setlists.sql), [correction RPC](../../supabase/migrations/202612120005_support_roster_identity_corrections.sql) | Apply the approved identity check to planning and corrections, with a concurrency-safe guard. |
| Medium | Setlists have no unique team/date constraint in the migrations. The reader picks the latest visible date. | [Team scope](../../supabase/migrations/202612100003_scope_weekly_setlists_to_teams.sql), [reader](../../client/lib/weekly-setlist-repository.ts) | Check service types and existing data. Multiple services on one date may be intentional. |
| Medium | Section leader foreign keys do not enforce that the roster member belongs to the setlist's team. The admin assignment RPC checks this, but an admin roster edit can move a member between teams. | [Roster schema](../../supabase/migrations/202612120004_add_setlist_roster_members.sql), [roster edit](../../supabase/migrations/202612120007_admin_manage_roster_members.sql), [assignment](../../supabase/migrations/202612120013_admin_assign_setlist_leaders.sql) | Protect existing references when moving a roster member and verify team consistency at the database boundary. |
| Medium | A roster account can be linked to multiple rows in the same team. Names are unique only as stored. | [Roster schema](../../supabase/migrations/202612120004_add_setlist_roster_members.sql) | Confirm the desired account-link rule. Audit duplicates before adding any per-team constraint. |
| Medium | Shared catalog reads are allowed for all authenticated users by a permissive policy. | [Read/write policies](../../supabase/migrations/202612110001_allow_weekly_setlist_writes.sql) | Confirm the catalog is intended to be global. Keep team history and roster details scoped to authorized users. |
| Medium | The YouTube database check accepts a host prefix without validating a video ID. | [Setlist schema](../../supabase/migrations/202612100002_create_weekly_setlists.sql) | Validate supported video URLs at the database write boundary before using IDs for matching or thumbnails. |
| Low | Foreign keys on song references lack dedicated indexes in these migrations. | [Setlist schema](../../supabase/migrations/202612100002_create_weekly_setlists.sql), [repertoire schema](../../supabase/migrations/202612120009_create_team_repertoire.sql) | Check query plans and data volume before adding indexes on frequently joined or deleted references. |

Priority reflects potential impact, not a verified exploit. The deployed policy state may differ from the migration history.

## Additional checks

- The admin recency functions use security-definer execution and explicit authorization predicates. Verify admin, member, non-member and anonymous cases against the deployed policy state.
- The team recency query counts matching slots, and its outer joins can produce zero-count entries for other teams' items. Verify count semantics and date filtering with fixtures before changing it.
- `saved_songs` has an idempotency key for retries. That key does not establish composition identity. Keep personal saves separate from shared catalog versions.
- Audit effective grants, policy combinations and function execution rights in the target database. Check the search path and schema write permissions of security-definer functions.

## Breakout gates

This is the first workstream. Each implementation sub-phase follows the 50 changed-line cap and 120-character code width rule. The boundaries below are proposals and may be split further.

| Gate | Work | Exit evidence |
| --- | --- | --- |
| A.1 | Inventory migration-defined tables, relationships, policies and functions. | Static findings recorded above. |
| A.2 | Replay migrations and verify effective grants with synthetic roles. | [Local results](./SONG-SCHEMA-AUDIT-A2.md) recorded. Hosted drift remains unverified. |
| A.3 | Check data integrity and collisions with read-only queries. | [Synthetic results](./SONG-SCHEMA-AUDIT-A3.md) recorded. Real-data inventory remains pending. |
| A.4 | Verify high-priority write and audit paths using test identities. | [Local results](./SONG-SCHEMA-AUDIT-A4.md) recorded. |
| A.5 | Review remediation options and approve a safe rollout order. | Owner approves scope and rollback plan. |
| A.6 | Implement each approved fix in separately reviewed sub-phases. | Local tests pass, diff budget checked, local commit recorded. |
| A.7 | Recheck schema and access after approved fixes. | Owner reviews evidence before uniqueness migration. |

A.2–A.4 have local synthetic results. A.5–A.7 local remediation and verification are recorded below. A.6 must be split into separate fixes and tests once the audit confirms scope. No hosted change is authorized.

## Decision on column count

There is no fixed column maximum. Keep fields together when they describe one concept, use foreign keys for relationships, and add constraints for actual invariants. Avoid splitting tables merely to reach three or five columns.

A.4 also found caller-supplied previous values in correction logs and planning logs that can reference another setlist’s slot. Validate the actual prior value and enforce slot/setlist consistency.

## Local remediation status

- [A.5 review](./SONG-SCHEMA-AUDIT-A5.md) records the local scope and rollback plan.
- [A.6 fixes](./SONG-SCHEMA-AUDIT-A6.md) address cross-owner personal writes, audit values, planning references and roster consistency.
- [A.7 recheck](./SONG-SCHEMA-AUDIT-A7.md) records regression checks and remaining release blockers.
- Direct setlist and catalog writes remain open until the protected uniqueness save path replaces them. Hosted schema and real-data checks remain pending.
