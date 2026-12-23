import { describe, expect, it, vi } from "vitest";
import type { AnalysisProvider } from "../providers/types";
import { pollQueueClaim } from "./queue-poll";
import { submitQueueClaim } from "./queue-submit";
import type { QueueRecord } from "./queue-repository";

describe("queue with a simulated provider", () => {
  it.each([
    ["guest", Array(10).fill("guest")],
    ["mixed", [...Array(5).fill("guest"), ...Array(5).fill("user")]],
    ["accounts", [...Array(5).fill("user"), ...Array(5).fill("other")]],
  ])("completes ten %s entries", async (_name, owners) => {
    const provider: AnalysisProvider = {
      submitUrl: vi.fn(async (url) => ({ providerJobId: url })),
      getStatus: vi.fn(async () => ({ status: "complete" as const })),
      getResult: vi.fn(async () => ({ key: { tonic: "C", mode: "Major" as const } })),
    };
    const updates: string[] = [];
    const repository = { update: vi.fn(async (_entry, change) => { updates.push(change.status); return true; }) };
    for (const [index, owner] of owners.entries()) {
      const entry = {
        id: String(index), url: `https://youtu.be/abcdefghij${index}`, attempts: 1,
        owner_user_id: owner === "guest" ? null : owner,
        guest_hash: owner === "guest" ? "guest" : null,
      } as QueueRecord;
      await submitQueueClaim(entry, repository as never, provider);
      await pollQueueClaim({ ...entry, provider_job_id: entry.url }, repository as never, provider);
    }
    expect(updates).toEqual(Array(10).fill(["processing", "complete"]).flat());
    expect(provider.submitUrl).toHaveBeenCalledTimes(10);
    expect(provider.getResult).toHaveBeenCalledTimes(10);
  });
});
