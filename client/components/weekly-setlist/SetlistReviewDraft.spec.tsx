// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import SetlistEditor from "./SetlistEditor";

vi.mock("@/auth/AuthProvider", () => ({ useAuth: () => ({ isAdmin: false }) }));
vi.mock("@/analysis/QueueProvider", () => ({ useQueue: () => ({ enabled: true }) }));
vi.mock("./SetlistQueueStatus", () => ({
  SetlistQueueStatus: ({ disabled, renderDetails }: {
    disabled: boolean; renderDetails: (locked: boolean, request: number, analyze: ReactNode) => ReactNode;
  }) => <><button disabled={disabled}>Review suggestions</button>{renderDetails(false, 0, null)}</>,
}));
vi.mock("@/lib/setlist-edit-api", () => ({
  getSetlist: async () => ({
    setlist: {
      id: "list", teamId: "team", serviceDate: "2026-12-20",
      praise: { leader: null, slots: [{ songId: "song", slotId: "slot", title: "Original" }, null] },
      worship: { leader: null, slots: [null, null] },
    },
    members: [], activeServiceDate: "2026-12-20", rolloverInMs: 604800000,
  }),
  saveSetlistEdit: vi.fn(),
}));
afterEach(cleanup);

it("keeps review disabled while a field draft is open", async () => {
  render(<MemoryRouter><SetlistEditor /></MemoryRouter>);
  const review = await screen.findByRole("button", { name: "Review suggestions" });
  fireEvent.keyDown(screen.getByRole("button", { name: "Actions for Original" }), { key: "Enter" });
  fireEvent.click(screen.getByRole("menuitem", { name: "Edit key" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Key" }), { target: { value: "G" } });
  expect((review as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect((review as HTMLButtonElement).disabled).toBe(false);
});
