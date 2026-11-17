# AI Workflow and Tool Responsibilities

## Authority
The product owner is the final decision-maker. Repository instructions and approved docs govern implementation. An AI tool may recommend but cannot silently change approved scope or architecture.

## Builder.io
Primary use:
- Dark Studio design system.
- Frontend pages and components.
- Responsive visual implementation.
- Frontend prototype with clearly marked mock results.
- Express API-facing work only where AGENTS.md permits.

Builder instructions:
- Connect to the canonical GitHub repository.
- Work in the existing frontend project.
- Read `AGENTS.md`, `docs/PRODUCT-SCOPE.md`, `docs/USER-FLOW.md`, and `docs/DESIGN-SYSTEM.md`.
- Do not create a separate disconnected app.
- Add API endpoints only when strictly necessary, per AGENTS.md. Do not implement authentication, library features, file upload, or unauthorized YouTube downloading/extraction.
- Report files changed and any assumptions.

## Codex
Primary use:
- Repository inspection and setup support.
- Express server and audio engine.
- Code review, debugging, tests, integration, and deployment preparation.

Codex instructions:
- Read `AGENTS.md` and relevant docs before acting.
- Inspect before editing.
- Make small scoped changes.
- Do not overwrite unrelated work.
- Run appropriate checks and report actual results.
- Flag material decisions for product-owner approval.

Status: Codex access is not yet configured (Phase 1 carry-forward).

## ChatGPT
Primary use:
- Help the product owner reason about options and trade-offs.
- Draft specifications and scoped prompts.
- Review architecture proposals and milestone evidence.
- Maintain consistency across roadmap and decisions.

## Standard task prompt format
Every implementation request should state:
1. Context and relevant documents.
2. One specific task.
3. Allowed files/directories to change.
4. Explicit exclusions.
5. Acceptance criteria.
6. Required checks.
7. Required report format.

## Required completion report
- Summary.
- Files changed.
- Commands/tests run.
- Results (pass/fail/not run).
- Assumptions.
- Risks or limitations.
- Suggested next task.

## Conflict handling
If Builder/Codex suggestions conflict with approved documents, stop and present the conflict with options. Do not silently choose a new direction.
