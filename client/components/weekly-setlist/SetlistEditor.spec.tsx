// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  getSetlist: vi.fn(),
  saveSetlistEdit: vi.fn(),
}));
vi.mock("@/lib/setlist-edit-api", () => api);
vi.mock("@/auth/AuthProvider", () => ({ useAuth: () => ({ isAdmin: false }) }));
import SetlistEditor from "./SetlistEditor";

const view = {
  id: "week-1",
  teamId: "team-1",
  serviceDate: "2026-12-20",
  praise: {
    leader: null,
    slots: [{ songId: "song-1", title: "Original" }, null],
  },
  worship: { leader: null, slots: [null, null] },
};
afterEach(cleanup);
beforeEach(() => {
  vi.resetAllMocks();
  api.getSetlist.mockResolvedValue({
    setlist: view,
    members: [],
    activeServiceDate: view.serviceDate,
    rolloverInMs: 604800000,
  });
});
function openSongEditor() {
  const button = screen.getAllByRole("button", { name: "Edit Song" })[0];
  fireEvent.click(button);
  fireEvent.change(screen.getByRole("textbox", { name: "Song" }), {
    target: { value: "Replacement" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save Song" }));
}
it("requires explicit confirmation after three changes this week", async () => {
  api.saveSetlistEdit
    .mockResolvedValueOnce({
      status: "confirmation_required",
      count: 3,
      field: "song",
    })
    .mockResolvedValueOnce({ status: "saved" });
  render(
    <MemoryRouter>
      <SetlistEditor />
    </MemoryRouter>,
  );
  await screen.findByText("Original", { exact: false });
  openSongEditor();
  const dialog = await screen.findByRole("alertdialog");
  expect(within(dialog).getByText(/changed 3 times this week/)).toBeTruthy();
  expect(api.saveSetlistEdit).toHaveBeenCalledTimes(1);
  fireEvent.click(within(dialog).getByRole("button", { name: "Proceed" }));
  await waitFor(() => expect(api.saveSetlistEdit).toHaveBeenCalledTimes(2));
  expect(api.saveSetlistEdit.mock.calls[1][0]).toMatchObject({
    field: "song",
    section: "praise",
    position: 1,
    value: "Replacement",
    expected: "Original",
    confirmed: true,
  });
});
it("cancels the warning without saving", async () => {
  api.saveSetlistEdit.mockResolvedValueOnce({
    status: "confirmation_required",
    count: 3,
    field: "song",
  });
  render(
    <MemoryRouter>
      <SetlistEditor />
    </MemoryRouter>,
  );
  await screen.findByText("Original", { exact: false });
  openSongEditor();
  const dialog = await screen.findByRole("alertdialog");
  fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
  expect(api.saveSetlistEdit).toHaveBeenCalledTimes(1);
});

it("opens one field at a time and keeps drafts when switching", async () => {
  render(
    <MemoryRouter>
      <SetlistEditor />
    </MemoryRouter>,
  );
  await screen.findByText("Original", { exact: false });
  const songs = screen.getAllByRole("button", { name: "Edit Song" });
  fireEvent.click(songs[0]);
  const song = screen.getByRole("textbox", { name: "Song" });
  expect(document.activeElement).toBe(song);
  fireEvent.change(song, { target: { value: "Draft title" } });

  fireEvent.click(screen.getAllByRole("button", { name: "Edit Leader" })[1]);
  const leader = screen.getByRole("combobox", { name: "Leader" });
  expect(document.activeElement).toBe(leader);
  expect(screen.queryByRole("textbox", { name: "Song" })).toBeNull();

  fireEvent.click(screen.getAllByRole("button", { name: "Edit Song" })[0]);
  expect(
    (screen.getByRole("textbox", { name: "Song" }) as HTMLInputElement).value,
  ).toBe("Draft title");
  expect(screen.queryByRole("combobox", { name: "Leader" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  fireEvent.click(screen.getAllByRole("button", { name: "Edit Song" })[0]);
  expect(
    (screen.getByRole("textbox", { name: "Song" }) as HTMLInputElement).value,
  ).toBe("Original");
  expect(api.saveSetlistEdit).not.toHaveBeenCalled();
});

it("copies the selected service and leaders before songs are entered", async () => {
  api.getSetlist.mockResolvedValue({
    setlist: {
      ...view,
      serviceDate: "2026-12-27",
      serviceType: "others",
      customServiceLabel: "Youth gathering",
      praise: { leader: { id: "r", name: "Rara" }, slots: [null, null] },
      worship: { leader: { id: "k", name: "Kiro" }, slots: [null, null] },
    },
    members: [],
    activeServiceDate: "2026-12-27",
    rolloverInMs: 604800000,
  });
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  render(
    <MemoryRouter>
      <SetlistEditor />
    </MemoryRouter>,
  );
  await screen.findByRole("heading", { name: "Youth gathering" });
  fireEvent.click(screen.getByRole("button", { name: "Copy setlist" }));
  await screen.findByText("Setlist copied.");
  expect(writeText).toHaveBeenCalledWith(
    [
      "Youth gathering",
      "December 27, 2026",
      "",
      "PRAISE",
      "Leader: Rara",
      "Songs: Pending",
      "",
      "WORSHIP",
      "Leader: Kiro",
      "Songs: Pending",
    ].join("\n"),
  );
  vi.unstubAllGlobals();
});

it("offers selectable text when clipboard access fails", async () => {
  const writeText = vi.fn().mockRejectedValue(new Error("Denied"));
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  render(
    <MemoryRouter>
      <SetlistEditor />
    </MemoryRouter>,
  );
  await screen.findByText("Original", { exact: false });
  fireEvent.click(screen.getByRole("button", { name: "Copy setlist" }));
  await screen.findByText(/clipboard unavailable/i);
  expect(
    (
      screen.getByLabelText(
        "Setlist text for manual copying",
      ) as HTMLTextAreaElement
    ).value,
  ).toContain("1. Original");
  vi.unstubAllGlobals();
});
