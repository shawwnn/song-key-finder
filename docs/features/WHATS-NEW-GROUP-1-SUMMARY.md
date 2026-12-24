# Bulletin group 1 summary

| Commit | Delivery |
|---|---|
| `f71135a` | Shared change contract and validation tests |
| `892e19f` | Bulletin entry storage |
| `1c25fbf` | Database access rules and review transitions |
| `8191b9c` | Protected Express ingestion |
| `b6cdd63` | Ingestion authorization tests |
| `9109329` | Change record format and agent instructions |

The contract validates records before Express stores them. Database rules keep drafts private
and allow admins to review entries. Repeated submissions retain the existing entry.

TypeScript and focused contract and ingestion tests passed. The SQL migrations require a
Supabase environment for runtime permission checks. No hosted database was modified.
