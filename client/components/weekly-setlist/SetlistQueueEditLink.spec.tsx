// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SetlistQueueStatus } from "./SetlistQueueStatus";

vi.mock("@/analysis/use-setlist-analysis", () => ({
  useSetlistAnalysis: () => ({
    entry: { status: "failed", error: { code: "VIDEO_PRIVATE", message: "Private video." } },
    comparison: null, submit: vi.fn(), refresh: vi.fn(),
  }),
}));
afterEach(cleanup);

it("opens the slot details and requests link editing", () => {
  render(<SetlistQueueStatus item="item" url="link" hasKey automatic={false} disabled={false}
    onComplete={vi.fn()} onTitle={vi.fn()} renderDetails={(_locked, request, ref) =>
      <details ref={ref}><summary>Details</summary><p>Request {request}</p></details>} />);
  fireEvent.click(screen.getByRole("button", { name: "Edit link" }));
  expect(screen.getByText("Request 1")).toBeTruthy();
  expect(screen.getByText("Details").closest("details")?.open).toBe(true);
});
