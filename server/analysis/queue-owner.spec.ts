import { describe, expect, it, vi } from "vitest";
import { hashGuestToken, resolveQueueOwner } from "./queue-owner";

const request = (token?: string) => ({ header: () => token }) as never;
const anonymous = vi.fn().mockResolvedValue({ status: "anonymous" });

describe("queue ownership", () => {
  it("creates a private guest capability for a new session", async () => {
    const access = await resolveQueueOwner(request(), true, anonymous);
    expect(access.status).toBe("ready");
    if (access.status !== "ready") throw new Error("Expected guest access");
    expect(access.guestToken).toHaveLength(43);
    expect(access.owner).toEqual({ guestHash: hashGuestToken(access.guestToken) });
  });

  it("requires a valid guest capability for existing sessions", async () => {
    expect(await resolveQueueOwner(request("invalid"), false, anonymous)).toEqual({ status: "unauthorized" });
    expect(await resolveQueueOwner(request(), false, anonymous)).toEqual({ status: "unauthorized" });
  });

  it("uses the verified account identity", async () => {
    const authenticated = vi.fn().mockResolvedValue({
      status: "authenticated", user: { id: "user-id" },
    });
    expect(await resolveQueueOwner(request(), false, authenticated)).toEqual({
      status: "ready", owner: { userId: "user-id" },
    });
  });

  it("rejects invalid credentials", async () => {
    const invalid = vi.fn().mockResolvedValue({ status: "invalid" });
    expect(await resolveQueueOwner(request(), true, invalid)).toEqual({ status: "unauthorized" });
  });

  it("preserves verification outages for a retryable response", async () => {
    const unavailable = vi.fn().mockResolvedValue({ status: "unavailable" });
    expect(await resolveQueueOwner(request(), true, unavailable)).toEqual({ status: "unavailable" });
  });
});
