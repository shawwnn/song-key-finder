// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SongPostRow } from "./SongPostRow";

const repository = vi.hoisted(() => ({ deleteSongPost: vi.fn(), updateSongPost: vi.fn() }));
vi.mock("@/lib/song-post-repository", () => repository);
const post = {
  id: "post", posterId: "owner", posterName: "Myra", songId: "song",
  title: "The Shade", artist: "Rex Orange County", sourceUrl: "https://youtu.be/abcdefghijk",
  keyTonic: "A#", mode: "Major" as const, createdAt: "2026-12-01", deletedAt: null,
};
afterEach(() => { cleanup(); vi.clearAllMocks(); });

it("shows personal review status when confirmation data is available", () => {
  const { rerender } = render(<SongPostRow post={post} owner onChanged={vi.fn()} reviewCount={0} />);
  expect(screen.getByText("Awaiting review")).toBeTruthy();
  rerender(<SongPostRow post={post} owner onChanged={vi.fn()} reviewCount={1} />);
  expect(screen.getByText("Confirmed")).toBeTruthy();
  rerender(<SongPostRow post={post} owner onChanged={vi.fn()} />);
  expect(screen.queryByText("Confirmed")).toBeNull();
});

it("shows a leading video and limits actions to the owner", () => {
  const { rerender } = render(<SongPostRow post={post} owner={false} onChanged={vi.fn()} />);
  expect(screen.getByRole("link", { name: /Open YouTube video for The Shade/ })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "The Shade" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Actions/ })).toBeNull();
  rerender(<SongPostRow post={post} owner userId="owner" onChanged={vi.fn()} />);
  expect(screen.getByRole("button", { name: "Actions for The Shade" })).toBeTruthy();
});

it("opens edit from the menu and requires confirmation to delete", async () => {
  render(<SongPostRow post={post} owner userId="owner" onChanged={vi.fn()} />);
  const trigger = screen.getByRole("button", { name: "Actions for The Shade" });
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  fireEvent.click(await screen.findByRole("menuitem", { name: "Edit" }));
  expect(await screen.findByRole("dialog", { name: "Edit song post" })).toBeTruthy();
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  fireEvent.click(await screen.findByRole("menuitem", { name: "Delete" }));
  expect(await screen.findByRole("alertdialog", { name: "Delete this post?" })).toBeTruthy();
  expect(repository.deleteSongPost).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Delete post" }));
  expect(repository.deleteSongPost).toHaveBeenCalledWith("post", "owner");
});
