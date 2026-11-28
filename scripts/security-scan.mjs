import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], {
  encoding: "utf8",
})
  .split("\0")
  .filter(Boolean);

const rules = [
  { label: "private key block", pattern: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/ },
  { label: "AWS access key", pattern: /\bAKIA[0-9A-Z]{16}\b/ },
  { label: "GitHub token", pattern: /\b(?:ghp|github_pat)_[A-Za-z0-9_]{20,}\b/ },
  { label: "Slack token", pattern: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/ },
  { label: "Stripe secret key", pattern: /\bsk_(?:live|test)_[A-Za-z0-9]{16,}\b/ },
  {
    label: "secret-bearing environment assignment",
    pattern:
      /^\s*(?:[A-Z0-9_]*(?:PRIVATE|SECRET|ACCESS_TOKEN|AUTH_TOKEN|PASSWORD)[A-Z0-9_]*|(?:API|AUTH)[_-]?TOKEN)\s*=\s*(?!["']?(?:$|placeholder|example|your[-_]|changeme|replace[-_]|test|mock|undefined|null))["']?[^"'\s]{16,}/im,
  },
  {
    label: "private Vite environment variable",
    pattern: /^\s*VITE_[A-Z0-9_]*(?:PRIVATE|SECRET|TOKEN|PASSWORD)[A-Z0-9_]*\s*=/im,
  },
];

const findings = [];

for (const file of files) {
  let contents;
  try {
    contents = readFileSync(file, "utf8");
  } catch {
    continue;
  }

  if (contents.includes("\0")) continue;

  for (const rule of rules) {
    const match = rule.pattern.exec(contents);
    if (!match) continue;

    const line = contents.slice(0, match.index).split("\n").length;
    findings.push(`${file}:${line} — ${rule.label}`);
  }
}

if (findings.length > 0) {
  console.error("Potential credentials detected:");
  for (const finding of findings) console.error(`- ${finding}`);
  process.exit(1);
}

console.log(`Security scan passed: ${files.length} repository files checked; no high-confidence credential patterns found.`);
