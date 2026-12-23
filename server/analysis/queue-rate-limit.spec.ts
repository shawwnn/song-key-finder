import { describe, expect, it, vi } from "vitest";
import { createQueueRateLimit } from "./queue-rate-limit";

describe("queue submission rate limit", () => {
  it("limits repeated submissions from one address", () => {
    const limit = createQueueRateLimit();
    const next = vi.fn();
    const response = { status: vi.fn(), json: vi.fn(), setHeader: vi.fn() };
    response.status.mockReturnValue(response);
    for (let i = 0; i < 31; i++) {
      limit({ ip: "test" } as never, response as never, next);
    }
    expect(next).toHaveBeenCalledTimes(30);
    expect(response.status).toHaveBeenCalledWith(429);
  });
});
