// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SongLeaderSelect } from "./SongLeaderSelect";

vi.mock("@/lib/song-leader-repository", () => ({
  readSongLeaderOptions: async () => [
    {
      member_id: "s",
      display_name: "Sarah",
      praise_suggested: true,
      worship_suggested: false,
    },
    {
      member_id: "m",
      display_name: "Maria",
      praise_suggested: false,
      worship_suggested: false,
    },
  ],
}));
afterEach(cleanup);

it("shows the section suggestion and emits manual selections and clears", async () => {
  const change = vi.fn();
  render(
    <SongLeaderSelect
      setlistId="list"
      section="praise"
      choice={{ source: "suggested", memberId: null }}
      onChange={change}
    />,
  );
  const select = screen.getByRole("combobox");
  await waitFor(() => expect(select).toBeEnabled());
  expect(
    screen.getByRole("option", { name: /Section suggestion · Sarah/ }),
  ).toBeInTheDocument();
  fireEvent.change(select, { target: { value: "m" } });
  expect(change).toHaveBeenLastCalledWith({ source: "manual", memberId: "m" });
  fireEvent.change(select, { target: { value: "none" } });
  expect(change).toHaveBeenLastCalledWith({ source: "manual", memberId: null });
});
