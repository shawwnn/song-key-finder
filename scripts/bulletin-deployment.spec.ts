import { describe, expect, it } from "vitest";
import { deploymentState } from "./bulletin-deployment.mjs";

const commit = "a".repeat(40);
const row = (id: string, status: string) => ({ deploy: { commit: { id }, status } });

describe("deployment status", () => {
  it("waits for the exact commit to go live", () => {
    expect(deploymentState([row("b".repeat(40), "live")], commit)).toBe("waiting");
    expect(deploymentState([row(commit, "build_in_progress")], commit)).toBe("waiting");
    expect(deploymentState([row(commit, "live")], commit)).toBe("live");
  });

  it("handles failed and superseded deployments", () => {
    expect(deploymentState([row(commit, "build_failed")], commit)).toBe("failed");
    expect(deploymentState([row(commit, "deactivated")], commit)).toBe("superseded");
  });
});
