// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

const authMocks = vi.hoisted(() => ({
  status: "accessDenied" as "accessDenied" | "signedOut" | "signedIn",
  isAdmin: false,
  reviewer: false,
}));

vi.mock("@/lib/use-key-reviewer-access", () => ({ useKeyReviewerAccess: () => ({ data: { reviewer: authMocks.reviewer } }) }));

vi.mock("@/components/admin/AdminAttention", () => ({ AdminAttention: () => null }));

vi.mock("@/auth/AuthProvider", () => ({
  useAuth: () => ({
    status: authMocks.status,
    isAdmin: authMocks.isAdmin,
    user: null,
    signInWithGoogle: vi.fn().mockResolvedValue({}),
    signOut: vi.fn().mockResolvedValue({}),
  }),
}));

vi.mock("@/components/auth/AuthControl", () => ({
  AuthControl: () => <button type="button">Sign in</button>,
}));

vi.mock("@/analysis/AnalysisProvider", () => ({
  useActiveAnalysis: () => null,
}));

import AppShell from "./AppShell";

afterEach(() => {
  cleanup();
  authMocks.status = "accessDenied";
  authMocks.isAdmin = false;
  authMocks.reviewer = false;
});

describe("AppShell navigation access", () => {
  it("links signed-in users to My Posts in both navigation views", () => {
    authMocks.status = "signedIn";
    render(<MemoryRouter><Routes><Route element={<AppShell />}>
      <Route path="*" element={<Outlet />} />
    </Route></Routes></MemoryRouter>);
    expect(screen.getByRole("navigation", { name: "Primary" })).toHaveTextContent("My Posts");
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("navigation", { name: "Menu navigation" })).toHaveTextContent("My Posts");
  });

  it("shows both team pages in signed-in desktop and mobile navigation", () => {
    authMocks.status = "signedIn";
    render(
      <MemoryRouter initialEntries={["/weekly-setlist"]}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="*" element={<Outlet />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    for (const label of ["Weekly Setlist", "Song Recency"]) {
      expect(screen.getByRole("navigation", { name: "Primary" })).toHaveTextContent(label);
    }
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    for (const label of ["Weekly Setlist", "Song Recency"]) {
      expect(screen.getByRole("navigation", { name: "Menu navigation" })).toHaveTextContent(label);
    }
  });

  it("shows Key Reviews only to signed-in reviewers", () => {
    authMocks.status = "signedIn";
    authMocks.reviewer = true;
    render(<MemoryRouter><Routes><Route element={<AppShell />}>
      <Route path="*" element={<Outlet />} />
    </Route></Routes></MemoryRouter>);
    expect(screen.getByRole("navigation", { name: "Primary" })).toHaveTextContent("Key Reviews");
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("navigation", { name: "Menu navigation" })).toHaveTextContent("Key Reviews");
  });

  it("keeps Analyze visible and hides Saved Songs in desktop and mobile navigation", () => {
    render(
      <MemoryRouter initialEntries={["/analyze"]}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="*" element={<Outlet />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getAllByRole("link", { name: "Analyze" })).toHaveLength(1);
    expect(
      screen.queryByRole("link", { name: "Songs" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Weekly Setlist" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Song Recency" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));

    expect(screen.getAllByRole("link", { name: "Analyze" })).toHaveLength(2);
    expect(
      screen.queryByRole("link", { name: "Songs" }),
    ).not.toBeInTheDocument();
  });
});
