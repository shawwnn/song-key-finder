// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ getSetlist: vi.fn(), saveSetlistEdit: vi.fn() }));
vi.mock("@/lib/setlist-edit-api", () => api);
vi.mock("@/auth/AuthProvider", () => ({ useAuth: () => ({ isAdmin: false }) }));
import SetlistEditor from "./SetlistEditor";

afterEach(cleanup);

it("confirms affected inherited songs before changing the section leader", async () => {
  const view = {
    id: "week", teamId: "team", serviceDate: "2026-12-27",
    praise: { leader: { id: "m", name: "Myra" }, slots: [{
      songId: "joy", title: "Joy", songLeader: { memberId: "m", name: "Myra", source: "suggested" },
    }, {
      songId: "grace", title: "Grace", songLeader: { memberId: "g", name: "Grace", source: "manual" },
    }] },
    worship: { leader: null, slots: [null, null] },
  };
  api.getSetlist.mockResolvedValue({
    setlist: view, activeServiceDate: view.serviceDate, rolloverInMs: 0,
    members: [{ id: "m", name: "Myra" }, { id: "a", name: "Ana" }],
  });
  api.saveSetlistEdit.mockResolvedValue({ status: "unchanged" });
  render(<MemoryRouter><SetlistEditor /></MemoryRouter>);
  await screen.findByRole("heading", { name: "01 Joy" });
  const section = document.querySelector('[data-setlist-section="praise"]') as HTMLElement;
  fireEvent.click(within(section).getByRole("button", { name: "Edit Section Leader" }));
  fireEvent.change(within(section).getByRole("combobox", { name: "Section Leader" }), { target: { value: "a" } });
  fireEvent.click(within(section).getByRole("button", { name: "Save Section Leader" }));
  const dialog = await screen.findByRole("alertdialog");
  expect(within(dialog).getByText("Joy")).toBeTruthy();
  expect(within(dialog).queryByText("Grace")).toBeNull();
  expect(api.saveSetlistEdit).not.toHaveBeenCalled();
  fireEvent.click(within(dialog).getByRole("button", { name: "Confirm change" }));
  await waitFor(() => expect(api.saveSetlistEdit).toHaveBeenCalledWith(expect.objectContaining({
    field: "singer", section: "praise", value: "a", expected: "m",
  })));
});
