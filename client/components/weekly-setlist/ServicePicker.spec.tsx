// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useParams } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ getUpcomingServices: vi.fn() }));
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
      <ServicePicker />
      {id && <p>Selected setlist</p>}
    </>
  );
}

it("loads later services and opens the selected setlist", async () => {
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
  await screen.findByRole("option", { name: /Thanksgiving.*January 1, 2027/ });
  expect(mocks.getUpcomingServices).toHaveBeenLastCalledWith(1);
  fireEvent.change(screen.getByRole("combobox"), {
    target: { value: "thanks" },
  });
  expect(screen.getByText("Selected setlist")).toBeInTheDocument();
  expect(screen.getByRole("combobox")).toHaveValue("thanks");
});
