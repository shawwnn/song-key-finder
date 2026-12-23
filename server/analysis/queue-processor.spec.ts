import { afterEach, expect, it, vi } from "vitest";
import { QueueStorageUnavailable } from "./queue-database";
import { QueueProcessor } from "./queue-processor";

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it("retries storage claims without stopping the processor", async () => {
  vi.useFakeTimers();
  vi.spyOn(console, "error").mockImplementation(() => {});
  const repository = {
    prune: vi.fn().mockResolvedValue(undefined),
    claim: vi.fn().mockRejectedValueOnce(new QueueStorageUnavailable()).mockResolvedValue(null),
  };
  const processor = new QueueProcessor(repository as never, {} as never);
  processor.start();
  await vi.advanceTimersByTimeAsync(0);
  await vi.advanceTimersByTimeAsync(30_000);
  expect(repository.claim).toHaveBeenCalledTimes(2);
  processor.stop();
});

it("resumes a known provider job without submitting again", async () => {
  vi.useFakeTimers();
  vi.spyOn(console, "info").mockImplementation(() => {});
  const entry = { id: "entry", provider_job_id: "known", created_at: new Date().toISOString() };
  const repository = { prune: vi.fn(), claim: vi.fn().mockResolvedValue(entry), update: vi.fn() };
  const provider = { getStatus: vi.fn().mockResolvedValue({ status: "processing" }), submitUrl: vi.fn() };
  const processor = new QueueProcessor(repository as never, provider as never);
  processor.start();
  await vi.advanceTimersByTimeAsync(0);
  expect(provider.getStatus).toHaveBeenCalledWith("known");
  expect(provider.submitUrl).not.toHaveBeenCalled();
  processor.stop();
});
