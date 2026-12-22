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

const dismiss = vi.hoisted(() => vi.fn());
vi.mock("@/lib/song-bulletin-actions", () => ({
  mergeDuplicate: vi.fn(),
  dismissDuplicate: dismiss,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

it("blocks same-service conflicts while allowing dismissal", async () => {
  const done = vi.fn().mockResolvedValue(undefined);
  render(
    <SongDuplicateCompare
      preview={{ ...previewFixture, conflicts: ["service"] }}
      onDone={done}
    />,
  );
  expect(screen.getByRole("button", { name: "Review merge" })).toBeDisabled();
  expect(screen.getByRole("alert")).toHaveTextContent("same service");
  fireEvent.click(screen.getByRole("button", { name: "Not a duplicate" }));
  await waitFor(() => expect(dismiss).toHaveBeenCalledWith("concern"));
});

it("blocks invalid source videos and permits choosing the other survivor", () => {
  render(
    <SongDuplicateCompare
      preview={{ ...previewFixture, invalid_video_songs: ["second"] }}
      onDone={vi.fn()}
    />,
  );
  expect(screen.getByRole("button", { name: "Review merge" })).toBeDisabled();
  fireEvent.click(screen.getByRole("radio", { name: /second/ }));
  expect(screen.getByRole("button", { name: "Review merge" })).toBeEnabled();
});
