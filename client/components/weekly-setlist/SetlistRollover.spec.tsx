// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSetlist: vi.fn(),
  saveSetlistEdit: vi.fn(),
  admin: false,
}));
vi.mock("@/lib/setlist-edit-api", () => mocks);
vi.mock("@/auth/AuthProvider", () => ({
  useAuth: () => ({ isAdmin: mocks.admin }),
}));
import SetlistEditor from "./SetlistEditor";

const week = (id: string, serviceDate: string) => ({
  id,
  teamId: "team",
  serviceDate,
  praise: { leader: null, slots: [null, null] },
  worship: { leader: null, slots: [null, null] },
});
const response = (id: string, date: string, activeServiceDate: string) => ({
  setlist: week(id, date),
  members: [],
  activeServiceDate,
  rolloverInMs: 1000,
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.resetAllMocks();
  mocks.admin = false;
});

it("switches weeks at the cutoff and keeps an unsaved draft available to copy", async () => {
  vi.useFakeTimers();
  mocks.getSetlist
    .mockResolvedValueOnce(response("old", "2026-12-20", "2026-12-20"))
    .mockResolvedValueOnce(response("new", "2026-12-27", "2026-12-27"));
  await act(async () => {
    render(
      <MemoryRouter>
        <SetlistEditor />
      </MemoryRouter>,
    );
  });
  fireEvent.click(screen.getAllByRole("button", { name: "Edit Song" })[0]);
  fireEvent.change(screen.getByRole("textbox", { name: "Song" }), {
    target: { value: "Unfinished" },
  });
  await act(async () => {
    vi.advanceTimersByTime(1250);
  });
  expect(
    screen.getByText(/Service date · Sunday, December 27, 2026/),
  ).toBeTruthy();
  expect(screen.getByRole("alert").textContent).toContain("Unfinished");
  expect(screen.queryByRole("textbox", { name: "Song" })).toBeNull();
  expect(mocks.saveSetlistEdit).not.toHaveBeenCalled();
});

it("restricts past-week editing to admins", async () => {
  mocks.getSetlist.mockResolvedValue(
    response("old", "2026-12-20", "2026-12-27"),
  );
  const page = () => (
    <MemoryRouter initialEntries={["/weekly-setlist/old"]}>
      <Routes>
        <Route path="/weekly-setlist/:id" element={<SetlistEditor />} />
      </Routes>
    </MemoryRouter>
  );
  const first = render(page());
  await screen.findByText(/Past week/);
  expect(
    screen.getAllByRole("button", { name: "Edit Song" })[0],
  ).toBeDisabled();
  expect(
    screen.queryByRole("button", { name: "Edit Service date" }),
  ).toBeNull();
  first.unmount();
  mocks.admin = true;
  render(page());
  await screen.findByText(/Past week/);
  expect(screen.getAllByRole("button", { name: "Edit Song" })[0]).toBeEnabled();
});

it("renders the selected service type as the prominent heading", async () => {
  mocks.getSetlist.mockResolvedValue({
    ...response("thanks", "2027-01-01", "2026-12-27"),
    setlist: { ...week("thanks", "2027-01-01"), serviceType: "thanksgiving" },
  });
  render(
    <MemoryRouter initialEntries={["/weekly-setlist/thanks"]}>
      <Routes>
        <Route path="/weekly-setlist/:id" element={<SetlistEditor />} />
      </Routes>
    </MemoryRouter>,
  );
  const heading = await screen.findByRole("heading", {
    name: "Thanksgiving",
    level: 1,
  });
  expect(heading.className).toContain("text-5xl");
  expect(screen.getByText("Friday, January 1, 2027")).toBeTruthy();
});
