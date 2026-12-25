// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SharedSongSlot } from "./SharedSongSlot";

afterEach(cleanup);
const song = { songId: "joy", title: "Joy", key: "G" };
const props = { setlistId: "week", section: "praise" as const, position: 1 as const, editable: true, onSaved: vi.fn() };

it("shows a leading clickable YouTube preview and a fallback if it fails", () => {
  const { container } = render(
    <SharedSongSlot {...props} song={{ ...song, youtubeUrl: "https://youtu.be/abcdefghijk" }} />,
  );
  const preview = screen.getByRole("link", { name: "Open YouTube video for Joy" });
  expect(preview.getAttribute("href")).toBe("https://www.youtube.com/watch?v=abcdefghijk");
  expect(preview.parentElement?.nextElementSibling?.textContent).toContain("Joy");
  expect(screen.getByRole("button", { name: "Actions for Joy" })).toBeTruthy();
  fireEvent.error(container.querySelector("img")!);
  expect(screen.getByRole("link", { name: "Open YouTube" })).toBeTruthy();
});

it("keeps songs without a valid video compact", () => {
  const { container } = render(<SharedSongSlot {...props} song={song} />);
  expect(container.querySelector("img")).toBeNull();
  expect(screen.queryByRole("link", { name: /YouTube/ })).toBeNull();
  expect(screen.getByRole("heading", { name: "01 Joy" })).toBeTruthy();
});
