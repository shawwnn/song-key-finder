import { afterEach, expect, it, vi } from "vitest";
import { QueueStorageUnavailable } from "./queue-database";
import { captureQueueMetadata } from "./queue-metadata";
import { pollQueueClaim } from "./queue-poll";
import { submitQueueClaim } from "./queue-submit";
import type { QueueRecord } from "./queue-repository";
import { fetchYoutubeMetadata } from "./youtube-metadata";

vi.mock("./youtube-metadata", () => ({ fetchYoutubeMetadata: vi.fn() }));
afterEach(() => vi.restoreAllMocks());
const entry = {
  id: "entry", url: "https://youtu.be/dQw4w9WgXcQ", purpose: "setlist", attempts: 1,
  comparison_snapshot: {}, metadata_status: "pending", provider_job_id: "known",
} as QueueRecord;

it("continues polling the same job after metadata storage and provider timeouts", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(fetchYoutubeMetadata).mockResolvedValue({ title: "Source", author: null });
  const repository = {
    storeMetadata: vi.fn().mockRejectedValue(new QueueStorageUnavailable()), update: vi.fn(),
  };
  const result = { key: { tonic: "C", mode: "Major" as const } };
  const provider = {
    submitUrl: vi.fn(), getResult: vi.fn().mockResolvedValue(result),
    getStatus: vi.fn().mockRejectedValueOnce(new Error("Timeout")).mockResolvedValueOnce({ status: "complete" }),
  };
  await captureQueueMetadata(entry, repository);
  await pollQueueClaim(entry, repository, provider as never);
  await pollQueueClaim(entry, repository, provider as never);
  expect(repository.update.mock.calls[0][1]).toMatchObject({ status: "processing", jobId: "known" });
  expect(repository.update.mock.calls[1][1]).toEqual({ status: "complete", result });
  expect(provider.submitUrl).not.toHaveBeenCalled();
});

it("surfaces a storage failure after submission for lease recovery", async () => {
  const repository = { update: vi.fn().mockRejectedValue(new QueueStorageUnavailable()) };
  const provider = { submitUrl: vi.fn().mockResolvedValue({ providerJobId: "known" }) };
  await expect(submitQueueClaim({ ...entry, provider_job_id: null }, repository, provider as never))
    .rejects.toBeInstanceOf(QueueStorageUnavailable);
  expect(provider.submitUrl).toHaveBeenCalledOnce();
});
