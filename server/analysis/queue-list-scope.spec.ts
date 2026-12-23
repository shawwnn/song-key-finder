import { expect, it, vi } from "vitest";
import { QueueRepository } from "./queue-repository";

it.each([
  [{ guestHash: "guest-hash" }, "guest_hash", "guest-hash"],
  [{ userId: "user-id" }, "owner_user_id", "user-id"],
] as const)("filters activity by its owner", async (owner, column, value) => {
  const query = {
    select: vi.fn().mockReturnThis(),
    or: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    range: vi.fn().mockReturnThis(),
    eq: vi.fn().mockResolvedValue({ data: [], error: null }),
  };
  const db = { from: vi.fn().mockReturnValue(query) };
  await new QueueRepository(db as never).list(owner, 0);
  expect(db.from).toHaveBeenCalledWith("analysis_queue_entries");
  expect(query.eq).toHaveBeenCalledOnce();
  expect(query.eq).toHaveBeenCalledWith(column, value);
});
