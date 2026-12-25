// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LatestBulletins } from "./LatestBulletins";

const query = vi.hoisted(() => ({ isLoading: false, isError: false, data: [] as unknown[] }));
vi.mock("@tanstack/react-query", () => ({ useQuery: () => query }));
vi.mock("@/lib/bulletin-repository", () => ({ readPublishedBulletins: vi.fn() }));

afterEach(() => { cleanup(); query.data = []; query.isLoading = false; query.isError = false; });

describe("latest bulletins", () => {
  it("shows an empty state without invented updates", () => {
    render(<MemoryRouter><LatestBulletins /></MemoryRouter>);
    expect(screen.getByText("Updates will appear here when published.")).toBeTruthy();
  });

  it("shows published entries and a history link", () => {
    query.data = [{
      id: "setlists-1", title: "Weekly setlists", description: "Browse services.",
      published_at: "2026-12-24T00:00:00Z",
    }];
    render(<MemoryRouter><LatestBulletins /></MemoryRouter>);
    expect(screen.getByText("Weekly setlists")).toBeTruthy();
    expect(screen.getByRole("link", { name: "View all updates" }).getAttribute("href")).toBe("/whats-new");
  });
});
