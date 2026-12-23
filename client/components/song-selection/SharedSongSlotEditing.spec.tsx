// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SharedSongSlot } from "./SharedSongSlot";

vi.mock("./SharedSongPicker", () => ({
  SharedSongPicker: ({ onClose }: { onClose: () => void }) => <button onClick={onClose}>Close picker</button>,
}));
afterEach(cleanup);

it("reports when a song draft opens and closes", () => {
  const onEditingChange = vi.fn();
  render(<SharedSongSlot setlistId="list" section="praise" position={1} song={null}
    editable onSaved={vi.fn()} onEditingChange={onEditingChange} />);
  fireEvent.click(screen.getByRole("button", { name: "Add song" }));
  expect(onEditingChange).toHaveBeenLastCalledWith(true);
  fireEvent.click(screen.getByRole("button", { name: "Close picker" }));
  expect(onEditingChange).toHaveBeenLastCalledWith(false);
});
