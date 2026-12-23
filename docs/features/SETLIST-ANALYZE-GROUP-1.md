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

Before 1.1, review the SQL enforcement and override contract from the master plan. The
recommendation uses a stored override for direct Saved Songs writes and an explicit flag in
authorized catalog creation. Do not bulk-rewrite legacy titles. Split migrations and tests
further if they exceed the source limit. Record actual commits and checks in the group summary.

## Completion summary

Pending implementation. After all acceptance checks pass, replace this section with the
narrative for the group's additional local summary commit.

Explain how shared title rules lead to the preview, how SQL and write guards preserve
those rules across Saved Songs and catalog creation, and how explicit spelling overrides reach
both interfaces. Include the parity and permission checks.

List every subphase commit ID in order with its contribution and connection to the next step.
Record verification commands and results, remaining risks, and the next group or release gate.
