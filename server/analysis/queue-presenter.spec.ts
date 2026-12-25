import { describe, expect, it } from "vitest";
import { presentQueueEntry } from "./queue-presenter";
import type { QueueRecord } from "./queue-repository";

describe("queue response privacy", () => {
  it("excludes owner and provider credentials", () => {
    const row = {
      id: "entry", url: "https://youtu.be/dQw4w9WgXcQ", status: "processing",
      created_at: "2026-12-23T00:00:00Z", started_at: "2026-12-23T00:01:00Z",
      owner_user_id: "private-user", guest_hash: "private-hash", provider_job_id: "private-job",
      lease_token: "private-lease",
    } as QueueRecord;
    const entry = presentQueueEntry(row);
    expect(entry.status).toBe("processing");
    expect(JSON.stringify(entry)).not.toContain("private");
  });

  it("reports missing results as a failure", () => {
    const row = {
      id: "entry", status: "complete", created_at: "2026-12-23T00:00:00Z", result: null,
    } as QueueRecord;
    expect(presentQueueEntry(row)).toMatchObject({ status: "failed", error: { code: "INVALID_PROVIDER_RESULT" } });
  });
});

it("never exposes stored provider messages", () => {
  const row = {
    id: "entry", url: "https://youtu.be/dQw4w9WgXcQ", status: "failed",
    created_at: "2026-01-01T00:00:00Z", error: { code: "VIDEO_PRIVATE", message: "secret" },
  } as QueueRecord;
  expect(presentQueueEntry(row)).toMatchObject({
    status: "failed", error: { code: "VIDEO_PRIVATE", message: expect.not.stringContaining("secret") },
  });
});
