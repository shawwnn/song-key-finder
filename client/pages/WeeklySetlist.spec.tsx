// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import WeeklySetlist from "./WeeklySetlist";

it("shows the four sample slots in service order with distinct pending states", () => {
  render(<WeeklySetlist />);
  const headings = screen.getAllByRole("heading", { level: 2 });
  expect(headings.map((heading) => heading.textContent)).toEqual([
    "praise",
    "worship",
  ]);
  expect(screen.getAllByRole("listitem")).toHaveLength(4);
  expect(screen.getByText("Awaiting song")).toBeTruthy();
  expect(screen.getByText("Key pending")).toBeTruthy();
});
