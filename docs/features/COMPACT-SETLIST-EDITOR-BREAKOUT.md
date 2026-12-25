# Compact Setlist Editor — Breakout

Work on `docs/compact-setlist-editor-discovery`. Commit each completed
subphase locally and proceed automatically. No push or deployment is approved.

## Rules

Keep each code commit within 50 changed lines and each code line within
120 characters. Split work further as needed. Run focused tests per behavior
and full checks before the final checkpoint.

## Subphases

| ID | Deliverable | Exit check |
| --- | --- | --- |
| A1 | Document decisions and scope | Review plan |
| B1 | Resolve affected inherited songs | Cover zero, one, multiple and manual choices |
| B2 | Add confirmation dialog | Show titles and proposed leader |
| B3 | Connect section leader changes | Cancel and confirm correctly |
| C1 | Add compact song summary | Show title, key, link and leader |
| C2 | Add contextual actions | Edit, remove and history remain available |
| C3 | Group additional fields | Accordion preserves editing and permissions |
| C4 | Connect compact rows | Preserve song selection and existing actions |
| D1 | Verify UI interactions | Test inheritance and confirmation edge cases |
| D2 | Final verification | Typecheck, tests, build and diff checks pass |

Further splits are permitted to meet the line limit. Preserve existing manual
assignments, explicit clears and unknown historical values. Existing database
permissions and audit paths remain in force.

## Local verification

All subphases are implemented in local commits. `pnpm typecheck`, `pnpm test`,
`pnpm build` and `pnpm security:scan` passed. Vitest reported 217 passing tests.
The build reported a client chunk size warning. Mobile-device visual review
and hosted behavior remain unverified. No push or deployment was performed.
