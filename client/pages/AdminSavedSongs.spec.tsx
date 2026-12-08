// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const authMocks = vi.hoisted(() => ({
  isAdmin: false,
  status: "signedOut" as "signedOut" | "signedIn" | "loading" | "accessDenied" | "unconfigured",
}));

vi.mock("@/auth/AuthProvider", () => ({
  useAuth: () => ({ status: authMocks.status, isAdmin: authMocks.isAdmin, user: null }),
}));
vi.mock("@/components/auth/AuthControl", () => ({ AuthControl: () => <button>Sign in</button> }));
vi.mock("@/components/saved-songs/AdminSavedSongsList", () => ({
  AdminSavedSongsList: () => <p>Admin list</p>,
}));

import AdminSavedSongs from "./AdminSavedSongs";

afterEach(() => {
  cleanup();
  authMocks.status = "signedOut";
  authMocks.isAdmin = false;
});

describe("AdminSavedSongs access states", () => {
  it("requires sign-in when signed out", () => {
    render(<AdminSavedSongs />);
    expect(screen.getByRole("heading", { name: "Sign in to continue" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  });

  it("denies a signed-in non-admin", () => {
    authMocks.status = "signedIn";
    render(<AdminSavedSongs />);
    expect(screen.getByRole("heading", { name: "Admin access required" })).toBeInTheDocument();
    expect(screen.queryByText("Admin list")).not.toBeInTheDocument();
  });

  it("renders the admin list only for an admin", () => {
    authMocks.status = "signedIn";
    authMocks.isAdmin = true;
    render(<AdminSavedSongs />);
    expect(screen.getByRole("heading", { name: "Saved-song administration" })).toBeInTheDocument();
    expect(screen.getByText("Admin list")).toBeInTheDocument();
  });
});
