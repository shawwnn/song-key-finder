// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

const authMocks = vi.hoisted(() => ({
  status: "accessDenied" as "accessDenied" | "signedOut",
}));

vi.mock("@/auth/AuthProvider", () => ({
  useAuth: () => ({
    status: authMocks.status,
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
});

describe("AppShell navigation access", () => {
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
      screen.queryByRole("link", { name: "Saved Songs" }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));

    expect(screen.getAllByRole("link", { name: "Analyze" })).toHaveLength(2);
    expect(
      screen.queryByRole("link", { name: "Saved Songs" }),
    ).not.toBeInTheDocument();
  });
});
