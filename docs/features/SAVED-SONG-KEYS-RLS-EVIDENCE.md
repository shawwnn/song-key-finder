# Saved Song Keys — live RLS verification evidence

Date: 2026-11-23
Status: VERIFIED AGAINST THE HOSTED SUPABASE PROJECT

This record preserves the actual authorization evidence for `public.saved_songs`. It contains no user email address, OAuth token, secret key, database password, or persistent song record.

## Method

1. Used the browser-safe project key without a user session to call the live REST API.
2. Used two separate Google-authenticated Supabase identities, called User A and User B.
3. Ran ownership tests in the Supabase SQL Editor under the `authenticated` role with each identity's JWT subject claim set in turn.
4. Created test rows only inside one transaction and issued `ROLLBACK` after results were returned.
5. Queried the known test IDs after rollback; the count was `0`.

The temporary result table existed only inside the transaction. It was not part of the application schema and did not receive RLS because it was automatically discarded by rollback.

## Results

| Test | Result |
| --- | --- |
| Anonymous SELECT | Denied: HTTP 401 |
| Anonymous INSERT | Denied: HTTP 401 |
| Anonymous UPDATE | Denied: HTTP 401 |
| Anonymous DELETE | Denied: HTTP 401 |
| User A creates own row | Passed |
| User A views own row | Passed |
| User A updates own row | Passed |
| User A deletes own row | Passed |
| User B creates/updates/deletes own row | Passed |
| User B views User A row | Denied |
| User B updates User A row | Denied |
| User B deletes User A row | Denied |
| User B inserts a row with User A as owner | Denied |
| Rollback cleanup | Passed: 0 test rows remained |

## Conclusion

The live table enforces the intended owner-only boundary for anonymous visitors and two distinct authenticated users. This completes G3b database-boundary verification. It does not replace later UI-level tests: the saved-song screens and save-from-analysis flow still need their own validation when implemented.
