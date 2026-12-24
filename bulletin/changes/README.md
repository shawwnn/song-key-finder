# Bulletin change records

Add one JSON file per meaningful feature update. Name it after its `id`, with a `.json` extension.
Reuse the same file while developing one update. Once deployed, leave it intact and add a new
record for a later improvement or removal.

```json
{
  "id": "setlists-week-navigation",
  "feature": "weekly-setlists",
  "kind": "improved",
  "title": "Browse earlier setlists",
  "description": "Move between weeks to find earlier services."
}
```

Use `new`, `improved`, or `removed` for `kind`. Keep titles and descriptions useful to people
who do not write code. Describe the replacement for a removed feature when one exists.
The workflow submits records after deployment. An admin chooses what to publish.
