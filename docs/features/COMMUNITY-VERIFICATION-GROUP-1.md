# Group 1 — Foundation

- 58da3c1 created private recording identities and key domains.
- 2af15c9 linked posts to recordings explicitly.
- e01f23e added reviewer grants.
- 465ac22 added key suggestions.
- b85b797 enforced one confirmation per reviewer and recording.
- 0d49f0b added restricted audit history.

The tables connect posts to recordings, suggestions and reviewer confirmations.
All six migrations applied in isolated PostgreSQL WASM. No hosted migration was run.
Authorization functions and lifecycle tests remain in the next group.
