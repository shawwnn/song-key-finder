# Queue scenario verification

## Local checks

- Ten entries in one guest session, five guest plus five account entries, and ten entries
  from one or two accounts were checked against the queue SQL functions.
- The mixed and account SQL tests verify ownership counts and reject an eleventh entry.
- The provider simulation exercises submission and result handling for ten entries in each
  scenario. The guest controller regression test verifies reuse of the first session token.
- The SQL ran in an isolated PostgreSQL WebAssembly runtime using the first four queue
  migrations and the local auth bootstrap. Docker was unavailable. This single connection
  test does not establish concurrent transaction behavior or validate Supabase hosting.

## Production check

One public-domain video, [Black Berry](https://www.youtube.com/watch?v=C4QKsl47rho), was
submitted through the deployed Analyze page. It moved from Processing to Key ready with an
E Major estimate. The earlier batch's last visible guest result also reached Key ready.

The local fix has not been deployed. This single-song check cannot verify ten-item guest
visibility, mixed ownership, cross-device access, or the accuracy of the estimated key.
Verify the batch after an approved deployment. Avoid repeated live submissions while the
provider is processing or its outcome is uncertain.
