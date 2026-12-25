// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SharedSongRemove } from "./SharedSongRemove";

const api = vi.hoisted(() => ({ writeSharedSongTool: vi.fn() }));
vi.mock("@/lib/shared-song-tool", () => api);
afterEach(() => { cleanup(); vi.resetAllMocks(); });

it("confirms removal and retries with explicit approval after a warning", async () => {
  api.writeSharedSongTool
    .mockResolvedValueOnce({ status: "confirmation_required", count: 3, field: "song" })
    .mockResolvedValueOnce({ status: "saved" });
  const saved = vi.fn();
  render(<SharedSongRemove setlistId="list" song={{
    songId: "song", slotId: "slot", versionId: "version", title: "Amazing Grace",
  }} onSaved={saved} />);
  fireEvent.click(screen.getByRole("button", { name: "Remove song" }));
  fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Remove" }));
  const warning = await screen.findByText(/has changed 3 times this week/);
  const dialog = warning.closest('[role="alertdialog"]') as HTMLElement;
  fireEvent.click(within(dialog).getByRole("button", { name: "Proceed" }));
  await waitFor(() => expect(saved).toHaveBeenCalledOnce());
  expect(api.writeSharedSongTool.mock.calls[1]).toEqual([
    "list", { action: "remove", item: "slot", version: "version", confirmed: true },
  ]);
});
