# Group E — admin duplicate bulletin decisions

## Owner selections

- Q1 A. Flag pairs with the same normalized title for review.
- Q2 A. Block a merge when both songs appear in one service until an admin corrects the conflict.
- Q3 A. Let the admin choose the surviving song ID.
- Q4 A. Merge references across all teams after showing the impact.
- Q5 A. Remember “Not a duplicate” until identifying details change.
- Q6 A. Archive the original song and record the merge in an audit log.
- Q7 A. Handle mistaken merges through a separate reviewed recovery correction. No automatic undo is planned.

The bulletin and navbar indicator are admin-only. Reading a concern leaves it active. Only a merge or a “Not a duplicate” decision clears it. No automatic merge, email or push notification is planned.

## Implementation review

Archive and audit records must preserve the information needed for reviewed recovery. Await owner confirmation of the complete design before implementation.
