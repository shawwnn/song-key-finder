import { describe, expect, it, vi } from "vitest";
import { QueueStorageUnavailable } from "../analysis/queue-database";
import { queueSubmitHandler } from "./analysis-queue-submit";

vi.mock("../auth/verify-user", () => ({
  verifyRequestUser: vi.fn().mockResolvedValue({ status: "anonymous" }),
}));

function response() {
  const res = { status: vi.fn(), json: vi.fn() };
  res.status.mockReturnValue(res);
  return res;
}

describe("queue submission route", () => {
  it("rejects invalid links before admission", async () => {
    const repository = { enqueue: vi.fn() };
    const res = response();
    await queueSubmitHandler(repository as never, { kick: vi.fn() } as never)(
      { body: { url: "https://example.com" } } as never, res as never, vi.fn(),
    );
    expect(res.status).toHaveBeenCalledWith(400);
    expect(repository.enqueue).not.toHaveBeenCalled();
  });

  it("returns the friendly message when full", async () => {
    const res = response();
    const repository = { enqueue: vi.fn().mockResolvedValue(null) };
    await queueSubmitHandler(repository as never, { kick: vi.fn() } as never)(
      { body: { url: "https://youtu.be/dQw4w9WgXcQ" }, header: () => undefined } as never,
      res as never, vi.fn(),
    );
    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      error: expect.objectContaining({ code: "QUEUE_BUSY" }),
    }));
  });

  it("returns a guest capability after admission", async () => {
    const res = response();
    const kick = vi.fn();
    const repository = { enqueue: vi.fn().mockResolvedValue("entry") };
    await queueSubmitHandler(repository as never, { kick } as never)(
      { body: { url: "https://youtu.be/dQw4w9WgXcQ" }, header: () => undefined } as never,
      res as never, vi.fn(),
    );
    expect(res.status).toHaveBeenCalledWith(202);
    expect(res.json).toHaveBeenCalledWith({ entryId: "entry", guestToken: expect.any(String) });
    expect(kick).toHaveBeenCalledOnce();
  });
});

it.each([
  [new QueueStorageUnavailable(), 503, "STORAGE_UNAVAILABLE"],
  [new Error("secret"), 500, "APPLICATION_ERROR"],
])("reports safe admission failures", async (error, status, code) => {
  const res = response();
  const repository = { enqueue: vi.fn().mockRejectedValue(error) };
  await queueSubmitHandler(repository as never, { kick: vi.fn() } as never)(
    { body: { url: "https://youtu.be/dQw4w9WgXcQ" }, header: () => undefined } as never, res as never, vi.fn(),
  );
  expect(res.status).toHaveBeenCalledWith(status);
  expect(res.json).toHaveBeenCalledWith({ error: expect.objectContaining({ code }) });
});
