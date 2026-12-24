import { readdir, readFile } from "node:fs/promises";
import { basename } from "node:path";

const { BULLETIN_INGEST_URL, BULLETIN_INGEST_TOKEN, GITHUB_SHA } = process.env;
const files = (await readdir("bulletin/changes")).filter((name) => name.endsWith(".json")).sort();
if (files.length && (!BULLETIN_INGEST_URL || !BULLETIN_INGEST_TOKEN || !GITHUB_SHA)) {
  throw new Error("Missing bulletin configuration");
}
if (files.length && new URL(BULLETIN_INGEST_URL).protocol !== "https:") throw new Error("HTTPS required");

for (const file of files) {
  const change = JSON.parse(await readFile(`bulletin/changes/${file}`, "utf8"));
  if (change.id !== basename(file, ".json")) throw new Error("Record ID must match its filename");
  const response = await fetch(BULLETIN_INGEST_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${BULLETIN_INGEST_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ change, commit: GITHUB_SHA }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Bulletin submission returned ${response.status}`);
}
