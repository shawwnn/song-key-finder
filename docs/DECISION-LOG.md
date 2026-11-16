# KeyFinder Decision Log

Record material decisions here. Newest decisions go at the top. Only decisions explicitly approved by the product owner are marked APPROVED.

## D-001 — Product-first development strategy
- Status: APPROVED
- Decision: Build the frontend experience and prototype first, then implement the Python engine and API, integrate, test, and deploy.
- Rationale: Establish the product experience early while keeping integration governed by shared requirements and an agreed API contract.
- Consequence: Frontend mock data must be clearly identified and later replaced with real engine output.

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
- Status: PROPOSED BASELINE — confirm during Phase 0 approval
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
