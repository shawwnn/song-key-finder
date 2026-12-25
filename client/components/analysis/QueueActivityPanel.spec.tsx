// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { QueueActivityPanel } from "./QueueActivityPanel";

const state = vi.hoisted(() => ({ entries: [] as import("@shared/analysis-queue").QueueEntry[] }));
vi.mock("@/analysis/QueueProvider", () => ({
  useQueue: () => ({
    enabled: true, entries: state.entries, panelOpen: false,
    openPanel: vi.fn(), closePanel: vi.fn(), submit: vi.fn(),
  }),
}));
afterEach(cleanup);

it("keeps activity accessible when only failures remain", () => {
  state.entries = [{
    id: "failed", url: "https://youtu.be/abcdefghijk", createdAt: 1, completedAt: 2,
    status: "failed", error: { code: "UNSUPPORTED_SOURCE", message: "Try another link." },
  }];
  const { rerender } = render(<MemoryRouter><QueueActivityPanel /></MemoryRouter>);
  expect(screen.getByRole("button", { name: /0 pending, 1 failed/ })).toBeTruthy();
  state.entries = [];
  rerender(<MemoryRouter><QueueActivityPanel /></MemoryRouter>);
  expect(screen.queryByRole("button", { name: /Analysis activity/ })).toBeNull();
});
