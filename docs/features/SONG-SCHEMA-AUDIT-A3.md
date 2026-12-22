# Schema audit A.3 — data integrity and collisions

Status: local synthetic checks complete. Real-data inventory remains pending.

## Method

Replayed the 28 migrations using in-memory PGlite 0.6.3 and seeded two teams, three songs, three setlists and deliberately conflicting roster entries. Ran read-only checks against the fixtures. The temporary harness was at `/private/tmp/song-schema-audit-pg/data-audit.cjs`.

## Results

| Check | Synthetic result | Interpretation |
| --- | --- | --- |
| Normalized title collisions | 1 group, 2 IDs | Review candidates. A title match does not prove duplication. |
| Same song within a setlist | 2 groups | Both violate the proposed same-service rule. |
| Same team and date | 1 group | May be separate services. Check service type and intended workflow before treating as an error. |
| Missing key or URL | 3 slots | Valid optional fields. |
| Account linked twice in a team | 1 group | Review roster identity before imposing a constraint. |
| Section leader from another team | 1 setlist | Foreign keys alone allow this mismatch. |
| Orphan song or repertoire references | 0 | Foreign keys protected these fixture references. |
| Equivalent video URL forms | 3 slots | Different URL forms can refer to the same video. |
| Same song, key and fixture video ID | 1 group | A candidate version duplicate across two URL forms. |

The video extraction used in the fixture check covers its two URL forms only. Production matching needs validated URL parsing.

## Baseline and limits

This branch uses the migration baseline at `2cc2080`. The separate working branch contains uncommitted flexible-service work, including a service-type migration. Review that change before integrating. Multiple services on one date can be intentional.

No hosted records were queried or changed. Run equivalent read-only checks in an authorized target environment before migrating existing data. Preserve ambiguous rows for review and never merge solely by title.
