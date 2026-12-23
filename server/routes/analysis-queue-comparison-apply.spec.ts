import { afterEach, expect, it, vi } from "vitest";
import { verifyRequestUser } from "../auth/verify-user";
import { SetlistQueueAccessError } from "../analysis/setlist-queue-repository";
import { comparisonApplyHandler } from "./analysis-queue-comparison-apply";

vi.mock("../auth/verify-user", () => ({ verifyRequestUser: vi.fn() }));
afterEach(() => vi.restoreAllMocks());
const id = "00000000-0000-4000-8000-000000000001";
const body = {
  entryId: id, key: "C Major", expected: {
    itemId: id, setlistId: id, section: "praise", position: 1, songId: id,
    versionId: null, title: "Song", key: "D", url: "https://youtu.be/dQw4w9WgXcQ",
  },
};

async function invoke(payload: unknown, apply = vi.fn()) {
  const response = { status: vi.fn().mockReturnThis(), json: vi.fn() };
  await comparisonApplyHandler({ apply } as never)({ params: { item: id }, body: payload } as never,
    response as never, vi.fn());
  return response;
}

it("rejects invalid and signed-out review requests", async () => {
  const apply = vi.fn();
  expect((await invoke({}, apply)).status).toHaveBeenCalledWith(400);
  vi.mocked(verifyRequestUser).mockResolvedValue({ status: "anonymous" });
  expect((await invoke(body, apply)).status).toHaveBeenCalledWith(401);
  expect(apply).not.toHaveBeenCalled();
});

it("uses the verified actor and reports revoked access", async () => {
  vi.mocked(verifyRequestUser).mockResolvedValue({ status: "authenticated", user: { id } });
  const apply = vi.fn().mockResolvedValueOnce({ status: "saved" })
    .mockRejectedValueOnce(new SetlistQueueAccessError("FORBIDDEN"));
  expect((await invoke(body, apply)).json).toHaveBeenCalledWith({ status: "saved" });
  expect(apply).toHaveBeenCalledWith(id, id, { ...body, confirmed: false });
  expect((await invoke(body, apply)).status).toHaveBeenCalledWith(403);
});
