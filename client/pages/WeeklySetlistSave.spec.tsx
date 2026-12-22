// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import WeeklySetlist from "./WeeklySetlist";

const save = vi.hoisted(() => vi.fn());
vi.mock("@/auth/AuthProvider", () => ({ useAuth: () => ({ isAdmin: false }) }));
vi.mock("@/lib/weekly-setlist-repository", async () => {
  const { MOCK_WEEKLY_SETLIST } = await import("@/lib/mock-weekly-setlist");
  return {
    readWeeklySetlist: async () => ({
      ...MOCK_WEEKLY_SETLIST,
      id: "setlist-1",
    }),
    saveWeeklySetlistItem: save,
  };
});

it("keeps the slot open after a failed save and confirms a successful retry", async () => {
  save
    .mockRejectedValueOnce(new Error("Denied"))
    .mockResolvedValueOnce(undefined);
  render(<WeeklySetlist />);
  await screen.findByText("Saved week", { exact: false });
  const input = screen.getByLabelText("Awaiting song");
  fireEvent.change(input, { target: { value: "Sunday Song" } });
  fireEvent.click(screen.getByRole("button", { name: "Add approved song" }));
  await screen.findByText("Could not save the approved song.");
  expect(screen.queryByRole("heading", { name: "Sunday Song" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Add approved song" }));
  await screen.findByRole("heading", { name: "Sunday Song" });
  await waitFor(() => expect(save).toHaveBeenCalledTimes(2));
});
