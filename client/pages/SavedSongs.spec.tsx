// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const authMocks = vi.hoisted(() => ({
  status: "signedOut" as "unconfigured" | "loading" | "signedOut" | "signedIn",
}));

vi.mock("@/auth/AuthProvider", () => ({
  useAuth: () => ({
    status: authMocks.status,
    user: authMocks.status === "signedIn" ? { id: "00000000-0000-4000-8000-000000000001" } : null,
  }),
}));

vi.mock("@/components/auth/AuthControl", () => ({
  AuthControl: () => <button>Sign in</button>,
}));

import SavedSongs from "./SavedSongs";

afterEach(() => {
  cleanup();
  authMocks.status = "signedOut";
});

describe("SavedSongs access states", () => {
  it("invites a signed-out visitor to sign in without showing private songs", () => {
    authMocks.status = "signedOut";
    render(<SavedSongs />);
    expect(screen.getByRole("heading", { name: "Keep your song keys close" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.queryByText("Your saved song keys will appear here.")).not.toBeInTheDocument();
  });

  it("does not promise a library while session state is loading", () => {
    authMocks.status = "loading";
    render(<SavedSongs />);
    expect(screen.getByText("Checking your saved library…")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sign in" })).not.toBeInTheDocument();
  });

  it("shows the signed-in library scaffold", () => {
    authMocks.status = "signedIn";
    render(<SavedSongs />);
    expect(screen.getByRole("heading", { name: "Saved Songs" })).toBeInTheDocument();
    expect(screen.getByText("Your saved song keys will appear here.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Add a song key" })).toBeInTheDocument();
  });

  it("explains when saved songs are unavailable", () => {
    authMocks.status = "unconfigured";
    render(<SavedSongs />);
    expect(screen.getByText("Saved Songs is not configured in this environment yet.")).toBeInTheDocument();
  });
});
