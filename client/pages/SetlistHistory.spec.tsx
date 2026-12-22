// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  status: "signedIn",
  getSetlistHistory: vi.fn(),
  getSetlistSummaries: vi.fn(),
}));
vi.mock("@/auth/AuthProvider", () => ({
  useAuth: () => ({ status: mocks.status }),
}));
vi.mock("@/lib/setlist-edit-api", () => mocks);
vi.mock("@/components/auth/AuthControl", () => ({
  AuthControl: () => <button>Sign in</button>,
}));
import SetlistHistory from "./SetlistHistory";

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  mocks.status = "signedIn";
});

it("shows the weekly lineup, blanks, and audit entries to signed-in users", async () => {
  mocks.getSetlistSummaries.mockResolvedValue({
    hasMore: false,
    items: [
      {
        id: "week",
        teamId: "team",
        serviceDate: "2026-12-20",
        praise: {
          leader: { id: "leader", name: "Leader" },
          slots: [
            {
              songId: "song",
              title: "Morning Song",
              key: "G",
              youtubeUrl: "https://youtu.be/abcd1234efg",
            },
            null,
          ],
        },
        worship: { leader: null, slots: [null, null] },
      },
    ],
  });
  mocks.getSetlistHistory.mockResolvedValue({
    hasMore: false,
    items: [
      {
        id: "change",
        serviceDate: "2026-12-20",
        section: "praise",
        position: 1,
        field: "song",
        actor: "Leader",
        actorId: "leader",
        changedAt: "2026-12-19T10:00:00Z",
        previousValue: null,
        nextValue: "Morning Song",
      },
    ],
  });
  render(
    <MemoryRouter>
      <SetlistHistory />
    </MemoryRouter>,
  );
  const weeks = await screen.findByRole("list", {
    name: "Weekly setlist history",
  });
  expect(within(weeks).getByRole("link", { name: "Sunday, December 20, 2026" })).toHaveAttribute(
    "href",
    "/weekly-setlist/week",
  );
  expect(within(weeks).getByRole("heading", { name: "Praise" })).toBeInTheDocument();
  expect(within(weeks).getByRole("heading", { name: "Worship" })).toBeInTheDocument();
  expect(within(weeks).getByText(/Morning Song/)).toBeInTheDocument();
  expect(within(weeks).getAllByText("Open slot")).toHaveLength(3);
  expect(within(weeks).getByRole("link", { name: "YouTube" })).toHaveAttribute(
    "href",
    "https://youtu.be/abcd1234efg",
  );
  expect(screen.getByText(/New · Morning Song/)).toBeInTheDocument();
});

it("does not request history while signed out", () => {
  mocks.status = "signedOut";
  render(
    <MemoryRouter>
      <SetlistHistory />
    </MemoryRouter>,
  );
  expect(
    screen.getByText(/Sign in with an approved account/),
  ).toBeInTheDocument();
  expect(mocks.getSetlistHistory).not.toHaveBeenCalled();
  expect(mocks.getSetlistSummaries).not.toHaveBeenCalled();
});
