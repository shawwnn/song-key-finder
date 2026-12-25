// @vitest-environment jsdom
import { createRef, useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { SetlistComparison } from "@shared/setlist-comparison";
import { applySetlistReview } from "@/analysis/apply-setlist-review";
import { SetlistReviewDialog } from "./SetlistReviewDialog";
vi.mock("@/analysis/apply-setlist-review", () => ({ applySetlistReview: vi.fn() }));
afterEach(() => { cleanup(); vi.resetAllMocks(); });
const current = { itemId: "item", title: "Old Song", key: "D", url: "link" };
const comparison = {
  current, snapshot: current, metadata: { title: "New Song" }, metadataStatus: "available",
  entry: { id: "entry", status: "complete", key: { tonic: "C", mode: "Major" } },
} as SetlistComparison;
const applied = vi.fn();
function open() {
  const focus = createRef<HTMLButtonElement>();
  function Host() {
    const [visible, setVisible] = useState(true);
    return <><button ref={focus}>Review</button>{visible &&
      <SetlistReviewDialog item="item" initial={comparison} returnFocus={focus}
        onClose={() => setVisible(false)} onApplied={applied} onTitle={vi.fn()} />}</>;
  }
  render(<Host />);
}
function chooseKey() { fireEvent.click(screen.getByLabelText(/Detected key · C Major/)); }
function apply() { fireEvent.click(screen.getByRole("button", { name: "Apply choices" })); }

it("clears choices when the slot changes and blocks expired results", async () => {
  const changed = { ...comparison, current: { ...comparison.current, key: "F" } };
  vi.mocked(applySetlistReview).mockResolvedValueOnce({ kind: "changed", comparison: changed })
    .mockResolvedValueOnce({ kind: "changed", comparison: null });
  open(); chooseKey(); apply();
  await screen.findByText(/Review the updated values/);
  expect((screen.getByLabelText(/Keep entered · F/) as HTMLInputElement).checked).toBe(true);
  chooseKey(); apply();
  await screen.findByText(/link or result changed/);
  expect((screen.getByRole("button", { name: "Apply choices" }) as HTMLButtonElement).disabled).toBe(true);
  expect(applied).not.toHaveBeenCalled();
});

it("requires confirmation before applying repeated key changes", async () => {
  vi.mocked(applySetlistReview).mockResolvedValueOnce({ kind: "confirm", count: 3 })
    .mockResolvedValueOnce({ kind: "done" });
  open(); chooseKey(); apply();
  const confirm = await screen.findByRole("button", { name: "Confirm key change" });
  fireEvent.click(confirm);
  await vi.waitFor(() => expect(applied).toHaveBeenCalled());
  expect(vi.mocked(applySetlistReview).mock.calls[1][4]).toBe(true);
});
