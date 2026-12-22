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
import { SongDuplicateCompare } from "./SongDuplicateCompare";
import { previewFixture } from "./test-fixture";

const actions = vi.hoisted(() => ({ merge: vi.fn(), dismiss: vi.fn() }));
vi.mock("@/lib/song-bulletin-actions", () => ({
  mergeDuplicate: actions.merge,
  dismissDuplicate: actions.dismiss,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

it("requires confirmation and uses the chosen survivor and snapshot", async () => {
  const done = vi.fn().mockResolvedValue(undefined);
  render(<SongDuplicateCompare preview={previewFixture} onDone={done} />);
  fireEvent.click(screen.getByRole("radio", { name: /second/ }));
  fireEvent.click(screen.getByRole("button", { name: "Review merge" }));
  expect(actions.merge).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Confirm global merge" }));
  await waitFor(() =>
    expect(actions.merge).toHaveBeenCalledWith("concern", "second", "snapshot"),
  );
  await waitFor(() => expect(done).toHaveBeenCalled());
});
