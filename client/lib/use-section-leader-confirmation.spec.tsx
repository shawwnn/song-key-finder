// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useSectionLeaderConfirmation } from "./use-section-leader-confirmation";

const section = {
  leader: { id: "m", name: "Myra" },
  slots: [{
    songId: "joy", title: "Joy",
    songLeader: { memberId: "m", name: "Myra", source: "suggested" as const },
  }, null] as const,
};

it("cancels a change without saving", async () => {
  const save = vi.fn().mockResolvedValue(true);
  const { result } = renderHook(() => useSectionLeaderConfirmation({ ...section, slots: [...section.slots] }, save));
  let request!: Promise<boolean>;
  act(() => { request = result.current.request("a"); });
  expect(result.current.pending?.songs[0].title).toBe("Joy");
  act(() => result.current.cancel());
  await expect(request).resolves.toBe(false);
  expect(save).not.toHaveBeenCalled();
});

it("confirms clearing inherited leaders and saves empty sections immediately", async () => {
  const save = vi.fn().mockResolvedValue(true);
  const { result } = renderHook(() => useSectionLeaderConfirmation({ ...section, slots: [...section.slots] }, save));
  let request!: Promise<boolean>;
  act(() => { request = result.current.request(null); });
  expect(result.current.pending?.id).toBeNull();
  await act(async () => { await result.current.confirm(); });
  await expect(request).resolves.toBe(true);
  expect(save).toHaveBeenCalledWith(null);
  const empty = renderHook(() => useSectionLeaderConfirmation({ leader: null, slots: [null, null] }, save));
  await act(async () => { await empty.result.current.request("a"); });
  expect(empty.result.current.pending).toBeNull();
  expect(save).toHaveBeenLastCalledWith("a");
});
