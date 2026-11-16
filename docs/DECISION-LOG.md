# KeyFinder Decision Log

Record material decisions here. Newest decisions go at the top. Only decisions explicitly approved by the product owner are marked APPROVED.

## D-005 — Express-based application architecture
- Date: 2026-11-16
- Status: APPROVED
- Decision: Use React 18 + TypeScript + Vite for the frontend and the integrated Node.js + Express 5 server for the API, in one repository with `client/`, `server/`, and `shared/`. Do not create `apps/web`, `apps/api`, or a separate FastAPI service.
- Supersedes: The Python, FastAPI, and `apps/` parts of D-004, and the Python engine and API references in D-001.
- Rationale: The Express architecture is implemented, type-checked, and tested. `AGENTS.md` requires product-owner approval before introducing another backend framework.
- Consequence: The audio-analysis implementation approach is decided in the audio-engine phase. Any separate service requires new approval.
- Approver: Product owner (instruction dated 2026-11-16).

## D-001 — Product-first development strategy
- Status: APPROVED
- Decision: Build the frontend experience and prototype first, then implement the Python engine and API, integrate, test, and deploy.
- Rationale: Establish the product experience early while keeping integration governed by shared requirements and an agreed API contract.
- Consequence: Frontend mock data must be clearly identified and later replaced with real engine output.
- Note: The Python engine and API references in this decision are superseded by D-005.

## D-002 — MVP excludes accounts and song library
- Status: APPROVED
- Decision: No login, Supabase Auth/database, saved library, or song management in the MVP.
- Rationale: Keep the first release focused on audio upload and key detection.
- Consequence: No database is required for the initial MVP unless a new approved requirement emerges.

## D-003 — YouTube analysis is conditional
- Status: APPROVED
- Decision: Do not implement YouTube downloading/extraction unless an authorized, compliant audio-access method is confirmed.
- Rationale: A URL does not itself grant rights or technical permission to retrieve audio.
- Consequence: Audio upload is the primary MVP input.

## D-004 — Initial technology baseline
- Status: SUPERSEDED by D-005. The Python, FastAPI, librosa, and `apps/` parts were not adopted.
- Decision: React + TypeScript + Vite; Python + FastAPI; librosa + NumPy + SciPy; one GitHub repository.
- Consequence: Revisit only with documented evidence and product-owner approval.

## Decision template
### D-XXX — Short title
- Date:
- Status: PROPOSED / APPROVED / REJECTED / SUPERSEDED
- Decision:
- Alternatives considered:
- Rationale:
- Benefits:
- Drawbacks/risks:
- Cost/security/maintenance implications:
- Reversibility:
- Approver:
