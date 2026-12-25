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
  const renderDetails = vi.fn((_locked: boolean, request: number) => <p>Request {request}</p>);
  render(<SetlistQueueStatus item="item" url="link" hasKey automatic={false} disabled={false}
    onComplete={vi.fn()} onTitle={vi.fn()} renderDetails={renderDetails} />);
  fireEvent.click(screen.getByRole("button", { name: "Edit link" }));
  expect(screen.getByText("Request 1")).toBeTruthy();
  expect(renderDetails).toHaveBeenLastCalledWith(false, 1, null);
});
