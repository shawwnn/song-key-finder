# Bulletin group 1 summary

| Commit | Delivery |
|---|---|
| `1b3d061` | Shared change contract and validation tests |
| `16048cb` | Bulletin entry storage |
| `eb101fe` | Database access rules and review transitions |
| `bae948e` | Protected Express ingestion |
| `b9892f5` | Ingestion authorization tests |
| `ba09d4b` | Change record format and agent instructions |

The contract validates records before Express stores them. Database rules keep drafts private
and allow admins to review entries. Repeated submissions retain the existing entry.

TypeScript and focused contract and ingestion tests passed. The SQL migrations require a
Supabase environment for runtime permission checks. No hosted database was modified.
