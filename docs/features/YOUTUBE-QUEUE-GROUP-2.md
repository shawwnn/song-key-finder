# Group 2 — Analyze and setlists

Status — Proposed execution plan. Start after Group 1 is complete and reviewed.

## Phase 3 — Analyze and navigation

| Subphase | Deliverable | Likely files | Review criteria |
| --- | --- | --- | --- |
| 3.1 | Add the queue client | client/analysis/ | Typed requests handle full and unavailable responses. |
| 3.2 | Add shared activity state | client/analysis/ | Navigation and refresh restore authorized entries. |
| 3.3 | Add conditional header control | client/components/layout/ | The control appears only while relevant work remains. |
| 3.4 | Add responsive activity panel | client/components/analysis/ | Mobile opens a sheet and desktop opens a side panel. |
| 3.5 | Add status visuals | client/components/analysis/ | Only processing animates, with reduced motion support. |
| 3.6 | Add completion notice | client/analysis/ | View results opens the panel for eight seconds. |
| 3.7 | Add recent results under Analyze | client/pages/Analyze.tsx | Each result expires 24 hours after completion. |
| 3.8 | Add guest transfer consent | client/analysis/, client/auth/ | Transfer requires consent and preserves expiry. |

## Phase 4 — Setlist integration

| Subphase | Deliverable | Likely files | Review criteria |
| --- | --- | --- | --- |
| 4.1 | Submit eligible setlist links | client/components/weekly-setlist/ | Only authorized editors trigger analysis for empty keys. |
| 4.2 | Display inline activity | client/components/weekly-setlist/, client/pages/ | Each song shows its own current status. |
| 4.3 | Handle a busy queue | client/components/weekly-setlist/ | Song data stays saved and Try again is available. |
| 4.4 | Control link editing | client/components/weekly-setlist/ | Queued links can change and processing links are locked. |
| 4.5 | Apply eligible estimated keys | server/ or approved database operation | Verify item, URL, permission and empty key before writing. |
| 4.6 | Handle stale results | server/analysis/, client/components/weekly-setlist/ | A changed link or manual key is preserved. |

Each implementation subphase uses the master plan's 50 changed source line limit and
124 character width. Split the listed subphases further as needed, including their tests.
The file locations depend on the approved Group 1 contracts.

## Group completion

Review the mobile and desktop flows, keyboard access, cross device restoration, guest
consent, setlist permissions and expiry. Record the actual local commit IDs, checks and
remaining risks in the additional group summary commit.
