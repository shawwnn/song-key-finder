# Shared song posts execution

Work on feature/shared-song-posts. Each subgroup allows at most 50 added and deleted source lines combined.
Source lines must be at most 120 characters. Include tests in the limit. Documentation is exempt.
Commit each verified subgroup locally. Continue automatically within and across groups.
Add a group summary commit recording subgroup commit IDs, verification and dependencies.
No pushes, hosted migrations or production deployment are included.

| Group | Subgroups | Dependency |
| --- | --- | --- |
| 1 Foundation | 1A plan, 1B posts schema, 1C policies, 1D deduplication | Existing catalog and auth |
| 2 Publication | 2A metadata, 2B publish operation, 2C queue hook, 2D guest and retry | Group 1 |
| 3 Songs UI | 3A route, 3B tabs, 3C rows, 3D search and sort, 3E edit and delete, 3F feedback | Groups 1 and 2 |
| 4 Setlists | 4A association, 4B cutoff, 4C audit, 4D scoped recency | Group 1 and publication |
| 5 Verification | 5A security, 5B integration, 5C responsive and accessibility, 5D build | Groups 1–4 |
| 6 Release preparation | 6A rollback, 6B final review | Group 5 |
