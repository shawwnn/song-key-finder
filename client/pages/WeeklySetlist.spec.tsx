// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
vi.mock("@/auth/AuthProvider", () => ({ useAuth: () => ({ isAdmin: false }) }));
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
  const slots = screen
    .getAllByRole("list", { name: /songs/ })
    .flatMap((list) => within(list).getAllByRole("listitem"));
  expect(slots).toHaveLength(4);
  expect(screen.getByText("Awaiting song")).toBeTruthy();
  expect(screen.getByText("Key pending")).toBeTruthy();
  const values = () => slots.map((slot) => slot.textContent);
  const expected = values();
  const input = screen.getByLabelText("Awaiting song");
  const swap = screen.getByRole("button", { name: "Swap praise songs" });
  expect(swap.hasAttribute("disabled")).toBe(true);
  fireEvent.change(input, { target: { value: " Sunday Song " } });
  fireEvent.click(screen.getByRole("button", { name: "Add approved song" }));
  expected[1] = "Sunday SongKey pendingEdit detailsSet keyAdd link";
  expect(values()).toEqual(expected);
  fireEvent.click(within(slots[0]).getByText("Edit details"));
  const key = screen.getByRole("textbox", { name: "Key for Lift Our Voices" });
  fireEvent.change(key, { target: { value: "Am" } });
  fireEvent.click(within(slots[0]).getByRole("button", { name: "Set key" }));
  expected[0] = "Lift Our VoicesAmDoneAdd link";
  expect(values()).toEqual(expected);
  fireEvent.click(within(slots[1]).getByText("Edit details"));
  const url = "https://youtu.be/abcd1234efg";
  const link = screen.getByLabelText("YouTube link for Sunday Song");
  fireEvent.change(link, { target: { value: url } });
  fireEvent.click(within(slots[1]).getByRole("button", { name: "Add link" }));
  expect(within(slots[1]).getByText("YouTube link added")).toBeTruthy();
  fireEvent.click(swap);
  const swappedSlots = screen
    .getAllByRole("list", { name: /songs/ })
    .flatMap((list) => within(list).getAllByRole("listitem"));
  expect(swappedSlots).toEqual([
    slots[1],
    slots[0],
    ...slots.slice(2),
  ]);
  const copy = screen.getByRole("button", { name: "Copy setlist" });
  fireEvent.click(copy);
  await screen.findByText("Setlist copied.");
  expect(writeText).toHaveBeenCalledWith(
    [
      `Sunday Song — ${url}`,
      "Lift Our Voices — Am",
      "Quiet in Your Presence — G — https://youtu.be/abc123def45",
      "Your Faithfulness — D",
    ].join("\n"),
  );
  writeText.mockRejectedValueOnce(new Error("Permission denied"));
  fireEvent.click(copy);
  await screen.findByText(/could not copy/i);
});
