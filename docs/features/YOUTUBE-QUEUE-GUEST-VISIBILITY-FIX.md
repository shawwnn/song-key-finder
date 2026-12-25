# Guest batch visibility fix

## Finding

The production ten-link test reported ten accepted submissions, but the guest activity panel
showed only one. The batch loop captured a controller with an empty guest token. Each request
could create a new guest identity, and the browser retained only the last token. The production
database was not inspected, so the actual number of completed jobs remains unknown.

## Subphase and summary

Commit `b49747b` updates the session hook to retain the latest token synchronously. The queue
controller reads it before each submission. The regression test submits ten links through one
controller and verifies that the final nine use the first token. This connects batch submission
to the same ownership scope used by activity retrieval.

Verification passed with `pnpm typecheck`, `pnpm test` (86 files, 252 tests) and `pnpm build`.
The build reported a large client chunk warning. Production verification remains pending after
deployment. Previously separated guest identities cannot be recovered by this client fix.

## Next stages

1. Verify ten visible entries and their terminal outcomes in an authorized production test.
2. Restore the familiar Analyze form and Smart Fill in a separate interface planning stage.
3. Plan richer setlist form integration after the Analyze experience is settled.

Keep provider failures and queue progress distinct from guest visibility. Follow the existing
50 changed source line and 120 character limits for subsequent implementation subphases.
