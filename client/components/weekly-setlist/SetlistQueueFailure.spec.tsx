// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SetlistQueueFailure } from "./SetlistQueueFailure";

afterEach(cleanup);
it("offers link editing for unsupported videos", () => {
  const edit = vi.fn();
  render(<SetlistQueueFailure error={{ code: "VIDEO_PRIVATE", message: "This video is private." }}
    onRetry={vi.fn()} onEditLink={edit} disabled={false} />);
  expect(screen.getByRole("alert").textContent).toContain("Unsupported video");
  fireEvent.click(screen.getByRole("button", { name: "Edit link" }));
  expect(edit).toHaveBeenCalled();
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
});

it("requires confirmation before retrying an uncertain submission", () => {
  const retry = vi.fn();
  render(<SetlistQueueFailure error={{ code: "SUBMISSION_UNCERTAIN", message: "Unconfirmed." }}
    onRetry={retry} onEditLink={vi.fn()} disabled={false} />);
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(retry).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Retry anyway" }));
  expect(retry).toHaveBeenCalledOnce();
});
