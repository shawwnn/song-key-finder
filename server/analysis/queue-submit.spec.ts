import { describe, expect, it, vi } from "vitest";
import { MagicChordsError } from "../providers/magic-chords";
import { submitQueueClaim } from "./queue-submit";
import type { QueueRecord } from "./queue-repository";

const entry = { id: "entry", url: "https://youtu.be/dQw4w9WgXcQ", attempts: 1 } as QueueRecord;

describe("queue submission", () => {
  it("does not submit a changed or invalid setlist link", async () => {
    const repository = { update: vi.fn() };
    const provider = { submitUrl: vi.fn() };
    await submitQueueClaim({ ...entry, url: "" }, repository as never, provider as never);
    expect(provider.submitUrl).not.toHaveBeenCalled();
    expect(repository.update).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ status: "failed" }));
  });

  it("stores the provider job before polling", async () => {
    const repository = { update: vi.fn() };
    const provider = { submitUrl: vi.fn().mockResolvedValue({ providerJobId: "private" }) };
    await submitQueueClaim(entry, repository as never, provider as never);
    expect(repository.update).toHaveBeenCalledWith(entry, expect.objectContaining({
      status: "processing", jobId: "private",
    }));
  });

  it("retries a rate limited submission", async () => {
    const repository = { update: vi.fn() };
    const provider = {
      submitUrl: vi.fn().mockRejectedValue(new MagicChordsError(429, "RATE_LIMITED", "Busy", 60)),
    };
    await submitQueueClaim(entry, repository as never, provider as never);
    expect(repository.update).toHaveBeenCalledWith(entry, expect.objectContaining({ status: "waiting_to_retry" }));
  });

  it("does not repeat an uncertain submission", async () => {
    const repository = { update: vi.fn() };
    const provider = { submitUrl: vi.fn().mockRejectedValue(new Error("Network")) };
    await submitQueueClaim(entry, repository as never, provider as never);
    expect(repository.update).toHaveBeenCalledWith(entry, expect.objectContaining({
      status: "failed", error: expect.objectContaining({ code: "SUBMISSION_UNCERTAIN" }),
    }));
  });
});

it("does not repeat a submission after an ambiguous server error", async () => {
  const repository = { update: vi.fn() };
  const provider = { submitUrl: vi.fn().mockRejectedValue(new MagicChordsError(503, "PROVIDER_UNAVAILABLE", "raw")) };
  await submitQueueClaim(entry, repository as never, provider as never);
  expect(repository.update).toHaveBeenCalledWith(entry, expect.objectContaining({
    status: "failed", error: expect.objectContaining({ code: "SUBMISSION_UNCERTAIN" }),
  }));
});

it("keeps a recognized video reason without the provider message", async () => {
  const repository = { update: vi.fn() };
  const provider = { submitUrl: vi.fn().mockRejectedValue(new MagicChordsError(403, "VIDEO_PRIVATE", "raw")) };
  await submitQueueClaim(entry, repository as never, provider as never);
  expect(repository.update).toHaveBeenCalledWith(entry, expect.objectContaining({
    status: "failed", error: expect.objectContaining({ code: "VIDEO_PRIVATE" }),
  }));
});
