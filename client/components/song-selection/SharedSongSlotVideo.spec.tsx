// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SharedSongSlot } from "./SharedSongSlot";

afterEach(cleanup);
const song = { songId: "joy", title: "Joy", key: "G" };
const props = { setlistId: "week", section: "praise" as const, position: 1 as const, editable: true, onSaved: vi.fn() };

it("features a linked song with a wide, clickable YouTube preview", () => {
  const { container } = render(
    <SharedSongSlot {...props} song={{ ...song, youtubeUrl: "https://youtu.be/abcdefghijk" }} />,
  );
  const preview = screen.getByRole("link", { name: "Open YouTube video for Joy" });
  expect(preview.getAttribute("href")).toBe("https://www.youtube.com/watch?v=abcdefghijk");
  const card = preview.closest(".grid");
  expect(card?.className).toContain("minmax(0,1fr)_minmax(0,2fr)");
  expect(card?.firstElementChild?.textContent).toContain("Actions");
  expect(screen.getByRole("link", { name: /Open YouTube for Joy/ }).getAttribute("href")).toContain("abcdefghijk");
  const image = container.querySelector("img")!;
  fireEvent.error(image);
  expect(screen.getByText("Thumbnail unavailable")).toBeTruthy();
});

it("keeps songs without a valid video compact", () => {
  const { container } = render(<SharedSongSlot {...props} song={song} />);
  expect(container.querySelector("img")).toBeNull();
  expect(screen.queryByRole("link", { name: /YouTube/ })).toBeNull();
  expect(screen.getByRole("heading", { name: "1. Joy" })).toBeTruthy();
});
