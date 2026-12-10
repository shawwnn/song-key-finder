// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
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
  const slots = screen.getAllByRole("listitem");
  const values = () => slots.map((slot) => slot.textContent);
  const expected = values();
  const input = screen.getByLabelText("Awaiting song");
  fireEvent.change(input, { target: { value: " Sunday Song " } });
  fireEvent.click(screen.getByRole("button", { name: "Add approved song" }));
  expected[1] = "Sunday SongKey pending";
  expect(values()).toEqual(expected);
});
