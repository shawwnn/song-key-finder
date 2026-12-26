# Personal Key Reviews — Group 1 Summary

## Scope

The local migrations introduce personal review records and record completion when a reviewer confirms
a key, submits a new correction, or acknowledges a new suggestion while retaining their own.

## Subphase commits

| Subphase | Commit | Deliverable |
| --- | --- | --- |
| 1.1 | `f3f9d6a` | Private review storage and displayed key change tracking |
| 1.2 | `bd8a355` | Backfill existing reviewer activity |
| 1.3 | `891d66d` | Independent review guard and completion helper |
| 1.4 | `758c9c6` | Record completion on confirmation |
| 1.5 | `6f7e05b` | Record completion on a new correction |
| 1.6 | `1c9a585` | Acknowledge a new suggestion |
| 1.7 | `a357730` | Clear review records when reviewer access is revoked |

The helpers connect the review actions to the same recording and exclude the reviewer's own matched posts.
The later queue read can use these records to determine which reviews remain pending.

## Review and verification

The migration files were checked for the 50 changed-line cap and 120-character width. The SQL was
reviewed locally. Database execution and permission checks have not been run.

Before accepting this group, verify migration replay, historical backfill, reviewer permissions,
own-post exclusion, acknowledgment and revocation in a disposable database. Review behavior after
withdrawal and dismissal as well. No hosted migration has been applied.

## Next group

Group 2 will expose the personal queue with confirmation status, pending time, grouping and pagination.
The frontend changes already present in the working tree predate this group and remain uncommitted.
