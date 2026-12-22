// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useParams } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUpcomingServices: vi.fn(),
  getServiceNeighbors: vi.fn(),
}));
vi.mock("@/lib/setlist-edit-api", () => mocks);
import { ServicePicker } from "./ServicePicker";

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

function BrowserPage() {
  const { id } = useParams();
  return (
    <>
      <ServicePicker currentId={id} />
      {id && <p>Selected setlist</p>}
    </>
  );
}

it("loads later services and opens the selected setlist", async () => {
  mocks.getServiceNeighbors.mockResolvedValue({
    current: {
      id: "thanks",
      serviceDate: "2027-01-01",
      serviceType: "thanksgiving",
    },
    previousId: "sunday",
    nextId: null,
  });
  mocks.getUpcomingServices
    .mockResolvedValueOnce({
      items: [
        {
          id: "sunday",
          serviceDate: "2026-12-27",
          serviceType: "sunday_celebration",
        },
      ],
      hasMore: true,
    })
    .mockResolvedValueOnce({
      items: [
        {
          id: "thanks",
          serviceDate: "2027-01-01",
          serviceType: "thanksgiving",
        },
      ],
      hasMore: false,
    });
  render(
    <MemoryRouter initialEntries={["/weekly-setlist"]}>
      <Routes>
        <Route path="/weekly-setlist/:id?" element={<BrowserPage />} />
      </Routes>
    </MemoryRouter>,
  );
  await screen.findByRole("option", { name: /Sunday celebration/ });
  fireEvent.click(screen.getByRole("button", { name: "Load more services" }));
  await screen.findByRole("option", { name: /Jan 1, 2027.*Thanksgiving/ });
  expect(mocks.getUpcomingServices).toHaveBeenLastCalledWith(1);
  fireEvent.change(screen.getByRole("combobox"), {
    target: { value: "thanks" },
  });
  expect(screen.getByText("Selected setlist")).toBeInTheDocument();
  expect(screen.getByRole("combobox")).toHaveValue("thanks");
});

it("navigates to adjacent saved services and displays dates outside the upcoming list", async () => {
  mocks.getUpcomingServices.mockResolvedValue({ items: [], hasMore: false });
  mocks.getServiceNeighbors.mockImplementation(async (id: string) => ({
    current: {
      id,
      serviceDate: id === "old" ? "2026-12-20" : "2026-12-27",
      serviceType: "sunday_celebration",
    },
    previousId: id === "old" ? null : "old",
    nextId: id === "old" ? "current" : null,
  }));
  function NavigationPage() {
    const { id } = useParams();
    return (
      <>
        <ServicePicker currentId={id} />
        <p>Viewing {id}</p>
      </>
    );
  }
  render(
    <MemoryRouter initialEntries={["/weekly-setlist/current"]}>
      <Routes>
        <Route path="/weekly-setlist/:id" element={<NavigationPage />} />
      </Routes>
    </MemoryRouter>,
  );
  await screen.findByRole("option", { name: /Dec 27, 2026/ });
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Previous" }));
  await screen.findByText("Viewing old");
  await screen.findByRole("option", { name: /Dec 20, 2026/ });
  expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  await screen.findByText("Viewing current");
});
