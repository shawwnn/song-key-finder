import { appendFile, readdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export function deploymentState(rows, commit) {
  const matches = rows.map((row) => row.deploy).filter((deploy) => deploy?.commit?.id === commit);
  if (matches.some((deploy) => deploy.status === "live")) return "live";
  if (matches.some((deploy) => deploy.status === "deactivated")) return "superseded";
  if (matches.some((deploy) => /failed|canceled/.test(deploy.status))) return "failed";
  return "waiting";
}

async function waitForDeployment() {
  const { RENDER_API_KEY, RENDER_SERVICE_ID, GITHUB_SHA, GITHUB_OUTPUT } = process.env;
  if (!GITHUB_OUTPUT) throw new Error("Missing workflow output");
  const files = await readdir("bulletin/changes");
  if (!files.some((file) => file.endsWith(".json"))) {
    await appendFile(GITHUB_OUTPUT, "ready=false\n");
    return;
  }
  if (!RENDER_API_KEY || !RENDER_SERVICE_ID || !GITHUB_SHA || !GITHUB_OUTPUT) throw new Error("Missing configuration");
  const url = `https://api.render.com/v1/services/${encodeURIComponent(RENDER_SERVICE_ID)}/deploys?limit=20`;
  for (let attempt = 0; attempt < 60; attempt++) {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${RENDER_API_KEY}` },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`Render returned ${response.status}`);
    const state = deploymentState(await response.json(), GITHUB_SHA);
    if (state === "live" || state === "superseded") {
      await appendFile(GITHUB_OUTPUT, `ready=${state === "live"}\n`);
      return;
    }
    if (state === "failed") throw new Error("Render deployment failed");
    await new Promise((resolve) => setTimeout(resolve, 15000));
  }
  throw new Error("Timed out waiting for Render");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await waitForDeployment();
