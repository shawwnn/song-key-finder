import { afterEach, expect, it, vi } from "vitest";
import { captureQueueMetadata } from "./queue-metadata";
import type { QueueRecord } from "./queue-repository";
import { fetchYoutubeMetadata } from "./youtube-metadata";

vi.mock("./youtube-metadata", () => ({ fetchYoutubeMetadata: vi.fn() }));
afterEach(() => vi.restoreAllMocks());

const entry = {
  id: "entry", url: "https://youtu.be/dQw4w9WgXcQ", purpose: "setlist",
  comparison_snapshot: {}, metadata_status: "pending",
} as QueueRecord;

it("stores unavailable metadata without failing the key", async () => {
  vi.mocked(fetchYoutubeMetadata).mockResolvedValue(null);
  const repository = { storeMetadata: vi.fn().mockResolvedValue(true) };
  await captureQueueMetadata(entry, repository);
  expect(repository.storeMetadata).toHaveBeenCalledWith(entry, null);
});

it("skips personal and already captured metadata", async () => {
  const repository = { storeMetadata: vi.fn() };
  await captureQueueMetadata({ ...entry, purpose: "analysis" }, repository);
  await captureQueueMetadata({ ...entry, metadata_status: "available" }, repository);
  expect(repository.storeMetadata).not.toHaveBeenCalled();
});

it("lets polling continue when metadata storage fails", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(fetchYoutubeMetadata).mockResolvedValue({ title: "Song", author: null });
  await expect(captureQueueMetadata(entry, {
    storeMetadata: vi.fn().mockRejectedValue(new Error("storage")),
  })).resolves.toBeUndefined();
});
