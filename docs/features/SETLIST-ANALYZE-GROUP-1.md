# Group 1 — Title formatting

## Phase 1 — Rules and preview

| Subphase | Change and likely files | Acceptance |
| --- | --- | --- |
| 1.1 | Add shared title examples and focused tests in `shared/` | Cover short words, edges, punctuation and overrides. |
| 1.2 | Implement the preview formatter in `shared/` | Examples pass; preserve known acronyms and non-Latin text. |
| 1.3 | Add SQL formatting function in a migration | SQL matches the example corpus; no existing rows change. |
| 1.4 | Add isolated SQL parity tests in `supabase/tests/` | SQL and preview agree on supported examples and overrides. |

## Phase 2 — Persistence

| Subphase | Change and likely files | Acceptance |
| --- | --- | --- |
| 2.1 | Add the approved spelling override field and saved-song write guard | New/edited titles format; existing rows stay unchanged. |
| 2.2 | Test saved-song writes and RLS in `supabase/tests/` | Own writes work; other users cannot edit; overrides survive. |
| 2.3 | Extend song selection validation and `client/lib/` types | An explicit override reaches the authorized save path. |
| 2.4 | Update private catalog resolver and shared save RPC | New catalog titles format; selecting existing songs never renames them. |
| 2.5 | Test catalog creation, reuse and permission boundaries | Overrides and legacy callers work without broadening access. |
| 2.6 | Connect personal and admin Saved Songs write paths | Create/update and admin RPCs preserve explicit overrides. |
| 2.7 | Test Saved Songs create, edit and admin paths | No unrelated edit silently recases an existing title. |

## Phase 3 — Preview controls

| Subphase | Change and likely files | Acceptance |
| --- | --- | --- |
| 3.1 | Add reusable preview and spelling override control in `client/components/` | Keyboard users can choose the exact spelling. |
| 3.2 | Connect the setlist song picker and Smart Fill draft | Preview does not rename a selected Catalog Song. |
| 3.3 | Connect personal and admin Saved Songs forms | Typed and fetched titles use the same rules. |
| 3.4 | Test preview and override flows | Both form families preserve intentional capitalization. |

## Group review

The owner approved database enforcement with an explicit spelling override. Existing titles
remain unchanged until edited. Selecting a Catalog Song never renames it.

## Completion summary

Group 1 is complete locally. The shared formatter supplies the preview, while PostgreSQL
enforces the same rules at the write boundary. The override travels through the existing
authorized write paths. Existing titles and selected catalog identities are preserved.

The local commits tell the story in order

- `534bb3e` defines examples for words, punctuation, mixed case and non-Latin titles.
- `81da36d` implements those examples in TypeScript for immediate previews.
- `1088f31` checks the examples and idempotence before the backend is connected.
- `e428478` implements the same rules in PostgreSQL.
- `be09ee1` checks SQL results against the shared examples and verifies the fixtures stay aligned.
- `8177cf2` adds the saved-title guard and stored spelling choice.
- `2620e1f` verifies ownership, overrides and preservation of legacy titles.
- `d81c9ca` guards catalog title writes without renaming existing selections.
- `f1d8378` verifies catalog selection preserves its title.
- `570b8d5` carries the explicit choice through catalog resolution.
- `1d748ed` verifies the choice does not affect later writes.
- `2615b49` adds the validated client and server contract for that choice.
- `d0d9af1` exposes admin writes through the existing authorization and audit operations.
- `132d3bb` checks admin creation, updates and denial of non-admin access.
- `79ba5a6` exposes spelling state in the authorized admin list and checks its access.
- `7d5ab0f` maps the stored choice through personal Saved Songs.
- `ea3885c` connects the admin list and write operations to their new contracts.
- `25b967e` adds the accessible preview and explicit spelling control.
- `3ca92fe` connects it to new setlist songs and tests the submitted choice.
- `1971411` makes unchanged legacy titles preview their stored spelling.
- `6962382` connects the preview to personal and admin song creation.
- `02db828` preserves the choice in personal edits.
- `3535d62` completes the same behavior for admin edits.

### Verification and limits

`pnpm test` passed 91 files and 283 tests. `pnpm typecheck` and `pnpm build` passed.
An isolated PGlite PostgreSQL runtime applied all 145 migrations and passed the title,
ownership, catalog, admin, setlist and queue SQL checks. The 14 title examples passed in both
implementations. PGlite is a local test runtime and was not added to project dependencies.

No production migration or deployment was performed. Before release, run the migrations and
SQL tests against a disposable Supabase environment and review migration order. The next group
adds queue diagnostics without changing the hosting service or queue capacity.
