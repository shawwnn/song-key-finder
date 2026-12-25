# Setlist Analyze implementation plan

Status — Groups 1 through 5 completed locally. Release approval and staging checks remain pending.
Production migrations, pushes and deployment remain subject to explicit approval.

## Scope and dependencies

The [approved discovery](./SETLIST-ANALYZE-FORM-DISCOVERY.md) defines the editor and review flow.
The [title rules](./SONG-TITLE-FORMATTING-PLAN.md) also apply to personal Saved Songs.
The [error decisions](./YOUTUBE-QUEUE-ERROR-HANDLING-DISCOVERY.md) cover the shared queue.
Keep the existing Express, React and Supabase architecture. Preserve current empty-key automatic
application, manual keys, setlist permissions and the Analyze page.

## Major groups

1. [Title formatting](./SETLIST-ANALYZE-GROUP-1.md) — Shared formatting, persistence and preview.
2. [Queue diagnostics](./SETLIST-ANALYZE-GROUP-2.md) — Safe errors, recovery and monitoring.
3. [Comparison service](./SETLIST-ANALYZE-GROUP-3.md) — Durable suggestions and authorized application.
4. [Setlist experience](./SETLIST-ANALYZE-GROUP-4.md) — Smart Fill, review and accessible status.
5. [Verification and release](./SETLIST-ANALYZE-GROUP-5.md) — Integrated checks and rollout review.

## Execution rules

- Work in order. After a group passes its checks and its summary is committed, review the next
  group. Continue within approved scope when no clarification or further approval is needed.
  Pause before the next group when a decision, clarification or required approval is outstanding.
  Use grill-with-docs to resolve design questions and record the answers before continuing.
  Approval of discovery does not authorize a production migration, push, deployment or
  infrastructure change.
- Each implementation subphase is one local commit with at most 50 changed source lines,
  counting additions and deletions, including tests. Source lines must be at most 120 characters.
  Split any oversized row into smaller coherent subphases before editing. Documentation may be longer.
- Run focused tests and typecheck as appropriate before each commit. Run the full test suite and
  build at each group boundary. Keep unrelated changes out of commits.
- Only after the group meets its acceptance criteria and checks pass, make one additional local
  summary commit. Keep the subphase commits intact.
- Write the summary as a narrative in the group document. List every actual subphase commit ID
  in order, explain what each changed and how it enables or depends on the others, then describe
  the complete behavior. Include commands and results, remaining risks and the next group.
  If checks fail or work is incomplete, record the blocker and do not mark the group complete.
- Record the owner approval that covers phase advancement. If existing approval does not cover
  the next phase or a decision gate, pause for the owner before starting it.
- Test database changes in an isolated database. Do not use production data for fixtures. Review
  migrations and rollback compatibility before requesting deployment approval.

## Architecture decisions before coding

Group 1 proposes database-enforced formatting for existing direct Saved Songs writes and catalog
creation, with an explicit spelling override. An alternative is moving all writes behind server
endpoints, which requires changing existing direct clients and authorization paths. Review the
schema and override contract before starting Group 1.

Group 3 proposes extending the existing durable queue with comparison metadata and snapshots.
An alternative is a separate suggestions table and lifecycle, which adds synchronization and
cleanup work. Review the migration, retention, authorization and provider quota impact before
starting Group 3. No new service or paid monitoring is planned.

### Trade-offs to review

- Database title enforcement covers existing direct Supabase writes and admin RPCs. It needs
  a migration, an explicit override contract and SQL/TypeScript parity tests. Routing all writes
  through Express would centralize formatting but require more client and permission changes.
  Rollback must preserve stored spellings and support older clients.
- Extending the queue reuses leases, capacity and expiry. It couples comparisons to existing
  queue migrations and requires stricter setlist read checks. A separate table isolates reviews
  but adds synchronization and cleanup. Both need migration review; disabling new comparisons
  should leave existing jobs recoverable.
