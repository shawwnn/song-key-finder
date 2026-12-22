# Group B — song identity commit story

Group B implements the local Phase 1 identity foundation on `docs/song-identity-grilling`. The 36 commits below are followed by this checkpoint commit. Hosted migrations and deployment remain unapproved.

## How the work connected

The first helpers establish a shared search vocabulary. Titles are normalized for finding candidates, while validated YouTube IDs recognize equivalent links. Optional version details can be validated without requiring an artist, key or video. SQL uses the same identity concepts at the database boundary.

The storage commits add version records without changing existing song IDs. Read policies and uniqueness constraints make the new records safe to use. The backfill maps valid historical details, and the synchronization trigger keeps later edits linked to a version while retaining earlier versions. Invalid legacy URLs remain unmapped for review.

The write path then locks the authorized setlist, resolves an explicit song or an unambiguous title, and checks occupied slots. The protected save writes the version, slot and repertoire membership together. The detail operation uses the same boundaries. The client adapters switch to these operations before direct writes are revoked. The UI waits for successful saves before confirming a slot or changed details. Tests and formatting commits close the checkpoint.

## Commit sequence

| Commit | Subphase | Purpose |
| --- | --- | --- |
| `98ae29b` | B.1 | Normalize song titles for search. |
| `2ae00d7` | B.2 | Identify validated YouTube videos. |
| `b9c88da` | B.3 | Validate optional song version details. |
| `f211aed` | B.4 | Validate video identity in PostgreSQL. |
| `ec77411` | B.5 | Add protected song version storage. |
| `19fa7d5` | B.6 | Scope version reads to visible setlists. |
| `6c6bde7` | B.7 | Enforce per-song version uniqueness. |
| `05c107e` | B.8 | Resolve or create a song version atomically. |
| `5057d26` | B.9 | Backfill unambiguous slot versions without merging songs. |
| `32600f7` | B.10 | Synchronize slot details with version references. |
| `b08a56a` | B.11 | Verify version synchronization and history. |
| `8489976` | B.12 | Prevent repeated songs across service slots. |
| `d6df44a` | B.13 | Normalize title candidates in PostgreSQL. |
| `ec4ab18` | B.14 | Lock authorized planning setlists. |
| `eaeec78` | B.15 | Resolve selected songs with explicit ambiguity handling. |
| `820ac7a` | B.16 | Validate idempotent occupied-slot retries. |
| `2e9fd44` | B.17 | Save songs and repertoire in one authorized transaction. |
| `977a99d` | B.18 | Verify protected song saves and retries. |
| `7fb1ba4` | B.19 | Protect setlist detail edits through an RPC. |
| `b474dac` | B.20 | Verify protected detail edits. |
| `a703822` | B.21 | Route song saves through the protected RPC. |
| `2a633a8` | B.22 | Verify protected save adapter. |
| `c89530d` | B.23 | Route detail edits through the protected RPC. |
| `25f09fe` | B.24 | Verify optional detail update flags. |
| `a3a00ec` | B.25 | Retire direct catalog and slot writes after adapter migration. |
| `fd5ee55` | B.26 | Confirm slots only after protected save succeeds. |
| `cbb9db1` | B.27 | Cover failed protected saves and retry. |
| `a33f841` | B.28 | Isolate version visibility assertions from backfill. |
| `a82cc5e` | B.29 | Account for preexisting version in uniqueness fixture. |
| `4d00ff4` | B.30 | Wrap version access assertion within line limit. |
| `ded6694` | B.31 | Format identity and version helpers. |
| `9e71341` | B.32 | Format protected save tests. |
| `6b558b1` | B.33 | Add disposable database SQL verification runner. |
| `7e574ef` | B.34 | Format protected repository adapters. |
| `dee8725` | B.35 | Confirm detail edits only after saving. |
| `fdbf1fb` | B.36 | Verify detail failure and retry. |

## Verification and limits

- `pnpm typecheck`, `pnpm test` and `pnpm build` passed. Vitest reported 41 files and 133 tests. The build reported a large client chunk warning.
- All 17 SQL checks passed in separate rollback transactions after replaying migrations in local PGlite with simulated authentication roles. A separate backfill check preserved IDs and URLs and left an invalid legacy URL unmapped.
- `bash -n supabase/tests/song_audit/run.sh` passed. The runner requires `psql` and an explicitly supplied disposable, migrated database URL in `SONG_AUDIT_DATABASE_URL`. It was not executed against a Supabase instance.
- Modified helper and adapter files passed Prettier. The existing weekly page already fails whole-file Prettier; its unrelated formatting was preserved.
- Subphases use at most 50 changed code lines and 120 characters per added code line after the readability fixes. Documentation is tracked separately.

## Decisions and remaining gates

- A song ID represents a composition. Different versions of that song cannot occupy two slots in the same service. A distinct composition may share the title.
- Within a song, version uniqueness uses key, video ID and case-insensitive artist, including missing values. Artist-only changes create a distinct version. This is the implemented interpretation for owner review.
- Title-only saves reuse a single normalized match and reject ambiguous matches. Phase 2 must provide the selection and explicit creation prompts before this flow is considered complete. Similar spelling suggestions, previews and history browsing remain in Phase 2.
- Real concurrent PostgreSQL sessions, hosted schema drift, production data collisions and deployment compatibility still need verification in an authorized test environment. The separate workspace has unrelated work that was left untouched.
- The admin bulletin and dedicated song-leader attribution remain later phases. Review this checkpoint before starting Phase 2. No hosted changes or pushes were made.
