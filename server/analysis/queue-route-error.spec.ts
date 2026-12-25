import { expect, it, vi } from "vitest";
import { QueueStorageUnavailable } from "./queue-database";
import { sendQueueRouteError } from "./queue-route-error";

it.each([
  [new QueueStorageUnavailable(), 503, "STORAGE_UNAVAILABLE"],
  [new Error("private details"), 500, "APPLICATION_ERROR"],
])("returns a safe response for %s", (error, status, code) => {
  const res = { status: vi.fn(), json: vi.fn() };
  res.status.mockReturnValue(res);
  sendQueueRouteError(res as never, error);
  expect(res.status).toHaveBeenCalledWith(status);
  expect(res.json).toHaveBeenCalledWith({ error: expect.objectContaining({ code }) });
  expect(JSON.stringify(res.json.mock.calls)).not.toContain("private details");
});
