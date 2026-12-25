// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { CompactSongSummary } from "./CompactSongSummary";
import { SongActionsMenu } from "./SongActionsMenu";

afterEach(cleanup);

it("shows the key and leader in the compact summary", () => {
  render(<CompactSongSummary position={1} song={{
    songId: "joy", title: "Joy", key: "G", youtubeUrl: "https://youtu.be/abcdefghijk",
    songLeader: { memberId: "m", name: "Myra", source: "suggested" },
  }} />);
  expect(screen.getByRole("heading", { name: "01 Joy" })).toBeTruthy();
  expect(screen.getByText("G")).toBeTruthy();
  expect(screen.getByText("Myra")).toBeTruthy();
});

it("opens contextual actions and invokes edit", async () => {
  const edit = vi.fn();
  render(<SongActionsMenu title="Joy" onEdit={edit} onRemove={vi.fn()} canRemove />);
  fireEvent.keyDown(screen.getByRole("button", { name: "Actions for Joy" }), { key: "Enter" });
  const item = await screen.findByRole("menuitem", { name: "Edit song" });
  fireEvent.click(item);
  expect(edit).toHaveBeenCalledOnce();
});

it("offers removal from the action menu", async () => {
  const remove = vi.fn();
  render(<SongActionsMenu title="Joy" onEdit={vi.fn()} onRemove={remove} canRemove />);
  fireEvent.keyDown(screen.getByRole("button", { name: "Actions for Joy" }), { key: "Enter" });
  fireEvent.click(await screen.findByRole("menuitem", { name: "Remove song" }));
  expect(remove).toHaveBeenCalledOnce();
});

it("shows the key field when no key has been declared", () => {
  render(<CompactSongSummary position={1} song={{ songId: "joy", title: "Joy" }} />);
  expect(screen.getByText("Not set")).toBeTruthy();
});
