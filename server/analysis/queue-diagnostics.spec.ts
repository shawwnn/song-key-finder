import { expect, it, vi } from "vitest";
import { logQueueDiagnostic, logQueueError } from "./queue-diagnostics";
import { QueueStorageUnavailable } from "./queue-database";

it("logs bounded metrics and safe identifiers without raw errors or URLs", () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  logQueueError("claim", new QueueStorageUnavailable(), {
    id: "https://private.example/secret", created_at: "invalid",
  });
  const event = JSON.parse(String(log.mock.calls[0][0]));
  expect(event).toMatchObject({ stage: "claim", code: "STORAGE_UNAVAILABLE" });
  expect(event.entryId).toBeUndefined();
  expect(event.rssMiB).toBeGreaterThan(0);
  expect(JSON.stringify(event)).not.toContain("secret");
  log.mockRestore();
});

it("records queue age without logging song details", () => {
  const log = vi.spyOn(console, "info").mockImplementation(() => {});
  logQueueDiagnostic("poll", null, { id: "00000000-0000-4000-8000-000000000001", created_at: "2000-01-01" });
  expect(JSON.parse(String(log.mock.calls[0][0]))).toMatchObject({ ageSeconds: 604800 });
  log.mockRestore();
});
