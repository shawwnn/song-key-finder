import { describe, expect, it, vi } from "vitest";
import { pollQueueClaim } from "./queue-poll";
import type { QueueRecord } from "./queue-repository";

const entry = { id: "entry", provider_job_id: "private", attempts: 1 } as QueueRecord;

describe("queue polling", () => {
  it("stores a completed key", async () => {
    const result = { key: { tonic: "C", mode: "Major" } };
    const provider = {
      getStatus: vi.fn().mockResolvedValue({ status: "complete" }),
      getResult: vi.fn().mockResolvedValue(result),
    };
    const repository = { update: vi.fn() };
    await pollQueueClaim(entry, repository as never, provider as never);
    expect(repository.update).toHaveBeenCalledWith(entry, { status: "complete", result });
  });

  it("keeps the same job when status is rate limited", async () => {
    const provider = {
      getStatus: vi.fn().mockResolvedValue({
        status: "failed", error: { code: "RATE_LIMITED", retryAfterSeconds: 60 },
      }),
    };
    const repository = { update: vi.fn() };
    await pollQueueClaim(entry, repository as never, provider as never);
    expect(repository.update).toHaveBeenCalledWith(entry, expect.objectContaining({
      status: "processing", jobId: "private",
    }));
  });
});
