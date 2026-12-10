// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import WeeklySetlist from "./WeeklySetlist";

afterEach(() => void vi.unstubAllGlobals());

it("fills the open slot and copies the whole setlist in service order", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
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
  expected[1] = "Sunday SongKey pendingSet key";
  expect(values()).toEqual(expected);
  const key = screen.getByRole("textbox", { name: "Key for Lift Our Voices" });
  fireEvent.change(key, { target: { value: "Am" } });
  fireEvent.click(within(slots[0]).getByRole("button", { name: "Set key" }));
  expected[0] = "Lift Our VoicesAm";
  expect(values()).toEqual(expected);
  const copy = screen.getByRole("button", { name: "Copy setlist" });
  fireEvent.click(copy);
  await screen.findByText("Setlist copied.");
  expect(writeText).toHaveBeenCalledWith(
    [
      "Lift Our Voices — Am",
      "Sunday Song",
      "Quiet in Your Presence — G — https://youtu.be/abc123def45",
      "Your Faithfulness — D",
    ].join("\n"),
  );
  writeText.mockRejectedValueOnce(new Error("Permission denied"));
  fireEvent.click(copy);
  await screen.findByText(/could not copy/i);
});
