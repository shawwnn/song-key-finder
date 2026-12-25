// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { SetlistComparison } from "@shared/setlist-comparison";
import { queueApi } from "@/analysis/queue-api";
import { SetlistQueueStatus } from "./SetlistQueueStatus";

const current = {
  itemId: "item", setlistId: "list", section: "praise", position: 1, songId: "song",
  versionId: "version", title: "Old Song", key: "D", url: "link",
} as const;
const comparison: SetlistComparison = {
  current, snapshot: current, metadata: { title: "New Song", author: null }, metadataStatus: "available",
  expiresAt: null, entry: { id: "entry", url: "link", createdAt: 1, completedAt: 2, status: "complete",
    key: { tonic: "C", mode: "Major" } },
};
vi.mock("@/analysis/use-setlist-analysis", () => ({
  useSetlistAnalysis: () => ({ entry: comparison.entry, comparison, refresh: vi.fn(), submit: vi.fn() }),
}));
vi.mock("@/analysis/queue-api", () => ({ queueApi: { setlist: vi.fn(), applyComparison: vi.fn() } }));
afterEach(() => { cleanup(); vi.resetAllMocks(); });

function open(onTitle = vi.fn()) {
  render(<SetlistQueueStatus item="item" url="link" hasKey automatic={false} disabled={false}
    onComplete={vi.fn()} onTitle={onTitle} renderDetails={() => null} />);
  fireEvent.click(screen.getByRole("button", { name: "Review suggestions" }));
}

it("cancels review without writing", () => {
  open();
  fireEvent.click(screen.getByLabelText(/Detected key · C Major/));
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(queueApi.applyComparison).not.toHaveBeenCalled();
});

it("opens the picker with the selected title and key as drafts", async () => {
  vi.mocked(queueApi.setlist).mockResolvedValue({ entry: comparison.entry, comparison });
  const onTitle = vi.fn();
  open(onTitle);
  fireEvent.click(screen.getByLabelText(/Use YouTube suggestion/));
  fireEvent.click(screen.getByLabelText(/Detected key · C Major/));
  fireEvent.click(screen.getByRole("button", { name: "Apply choices" }));
  await vi.waitFor(() => expect(onTitle).toHaveBeenCalledWith({
    title: "New Song", key: "C Major", url: "link", itemId: "item", versionId: "version",
  }));
  expect(queueApi.applyComparison).not.toHaveBeenCalled();
});
