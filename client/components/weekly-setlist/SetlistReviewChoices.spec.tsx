// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { SetlistComparison } from "@shared/setlist-comparison";
import { SetlistReviewChoices } from "./SetlistReviewChoices";

afterEach(cleanup);
it("shows actual values and keeps title and key choices independent", () => {
  const comparison = {
    current: { title: "Old Song", key: "D" }, metadata: { title: "amazing grace" },
    entry: { status: "complete", key: { tonic: "C", mode: "Major" },
      alternatives: [{ tonic: "E", mode: "Minor" }] },
  } as SetlistComparison;
  const onTitle = vi.fn();
  const onKey = vi.fn();
  render(<SetlistReviewChoices comparison={comparison} useTitle={false} keyChoice={null}
    onTitle={onTitle} onKey={onKey} />);
  expect(screen.getByText(/YouTube title · amazing grace/)).toBeTruthy();
  fireEvent.click(screen.getByLabelText(/Use YouTube suggestion/));
  expect(onTitle).toHaveBeenCalledWith(true);
  expect(onKey).not.toHaveBeenCalled();
  fireEvent.click(screen.getByLabelText(/Alternative estimate · E Minor/));
  expect(onKey).toHaveBeenCalledWith("E Minor");
});

it("keeps key choices available when YouTube title lookup fails", () => {
  const comparison = {
    current: { title: "Old Song", key: "D" }, metadata: null, metadataStatus: "unavailable",
    entry: { status: "complete", key: { tonic: "C", mode: "Major" } },
  } as SetlistComparison;
  render(<SetlistReviewChoices comparison={comparison} useTitle={false} keyChoice={null}
    onTitle={vi.fn()} onKey={vi.fn()} />);
  expect(screen.getByText(/YouTube title unavailable/)).toBeTruthy();
  expect(screen.getByLabelText(/Detected key · C Major/)).toBeTruthy();
});
