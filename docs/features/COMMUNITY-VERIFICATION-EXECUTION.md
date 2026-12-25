# Community key verification execution

The owner approved the product and architecture plan. Production activation remains a separate decision.

## Groups

1. Foundation: private recording identities, reviewer grants and confirmation storage.
2. Operations: protected matching, review, admin and read functions with transactional checks.
3. Interface: inline verification, reviewer actions and admin management in Dark Studio.
4. Release evidence: integration tests, privacy and rollback review, and release checklist.

Each implementation subphase is limited to 50 changed source lines, additions plus deletions,
including tests and migrations. Source lines have a 120-character limit. Split coherent changes
before committing. Validate and locally commit each subphase. At each group boundary, commit
a separate summary with commit IDs, verification evidence and remaining risks. Continue to the
next approved group automatically. Stop for new material decisions or production activation.
Keep unrelated workspace changes out of these commits. No remote push is included.

Shared posts are present on the selected main baseline. Existing posts begin unconfirmed;
recordings are matched explicitly. No hosted migrations are part of local implementation.

## Local execution status

Groups 1–4 are committed on the feature branch. See the group summaries and release checklist
for evidence and outstanding release gates. The full suite has six baseline failures. No remote
push, hosted migration or production deployment was performed.
