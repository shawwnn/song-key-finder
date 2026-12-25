// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import type { QueueEntry } from "@shared/analysis-queue";
import { QueueActivityTabs } from "./QueueActivityTabs";

vi.mock("./QueueResultCard", () => ({
  QueueResultCard: () => <p>Result details</p>,
}));

const base = { url: "https://youtu.be/abcdefghijk", createdAt: 1 };
const active: QueueEntry = { ...base, id: "a", title: "Grace", status: "processing", startedAt: 2 };
const complete: QueueEntry = {
  ...base, id: "c", title: "Joy", status: "complete", completedAt: 3,
  key: { tonic: "G", mode: "Major" },
};
const failed: QueueEntry = {
  ...base, id: "f", title: "Tutorial", status: "failed", completedAt: 3,
  error: { code: "UNSUPPORTED_SOURCE", message: "Try another video." },
};
afterEach(cleanup);

function view(entries: QueueEntry[], onRetry = vi.fn(), onClose = vi.fn()) {
  return <MemoryRouter><QueueActivityTabs entries={entries} onRetry={onRetry} onClose={onClose} /></MemoryRouter>;
}

it("groups entries and switches when the selected tab becomes empty", () => {
  const { rerender } = render(view([active, complete, failed]));
  expect(screen.getByRole("tab", { name: "Active (1)" }).getAttribute("data-state")).toBe("active");
  expect(screen.queryByText("Tutorial")).toBeNull();
  rerender(view([complete, failed]));
  expect(screen.getByRole("tab", { name: "Failed (1)" }).getAttribute("data-state")).toBe("active");
  expect(screen.queryByRole("tab", { name: /Active/ })).toBeNull();
  expect(screen.getByText("Tutorial")).toBeTruthy();
  rerender(view([complete]));
  expect(screen.getByRole("tab", { name: "Results (1)" }).getAttribute("data-state")).toBe("active");
});

it("opens failures first without active work and offers a fresh link", () => {
  const retry = vi.fn();
  const close = vi.fn();
  render(view([complete, failed], retry, close));
  const link = screen.getByRole("link", { name: "Try another link" });
  expect(link.getAttribute("href")).toBe("/analyze");
  fireEvent.click(link);
  expect(close).toHaveBeenCalled();
  expect(retry).not.toHaveBeenCalled();
  expect(screen.queryByRole("button", { name: /retry/i })).toBeNull();
});

it("confirms uncertain submissions before retrying", () => {
  const retry = vi.fn();
  const uncertain: QueueEntry = { ...failed, error: { code: "SUBMISSION_UNCERTAIN", message: "Unconfirmed." } };
  render(view([uncertain], retry));
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(retry).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Retry anyway" }));
  expect(retry).toHaveBeenCalledWith(base.url);
});

it("lets users switch tabs without changing the other entries", () => {
  render(view([active, complete, failed]));
  fireEvent.mouseDown(screen.getByRole("tab", { name: "Results (1)" }), { button: 0, ctrlKey: false });
  expect(within(screen.getByRole("tabpanel")).getByText("Joy")).toBeTruthy();
});
