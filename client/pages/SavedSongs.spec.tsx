// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const authMocks = vi.hoisted(() => ({
  status: "signedOut" as "unconfigured" | "loading" | "signedOut" | "signedIn" | "accessDenied",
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

vi.mock("@/components/saved-songs/SavedSongsList", () => ({
  SavedSongsList: () => <p>Saved list</p>,
}));

import SavedSongs from "./SavedSongs";

function renderPage() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <SavedSongs />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  authMocks.status = "signedOut";
});

describe("SavedSongs access states", () => {
  it("invites a signed-out visitor to sign in without showing private songs", () => {
    authMocks.status = "signedOut";
    renderPage();
    expect(screen.getByRole("heading", { name: "Keep your song keys close" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.queryByText("Your saved song keys will appear here.")).not.toBeInTheDocument();
  });

  it("does not promise a library while session state is loading", () => {
    authMocks.status = "loading";
    renderPage();
    expect(screen.getByText("Checking your saved library…")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sign in" })).not.toBeInTheDocument();
  });

  it("shows the signed-in library scaffold", () => {
    authMocks.status = "signedIn";
    renderPage();
    expect(screen.getByRole("heading", { name: "Saved Songs" })).toBeInTheDocument();
    expect(screen.getByText("Your saved song keys will appear here.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Add a song key" })).toBeInTheDocument();
  });

  it("handles a rejected account without leaving the page undefined", () => {
    authMocks.status = "accessDenied";
    renderPage();
    expect(screen.getByRole("heading", { name: "Saved Songs unavailable" })).toBeInTheDocument();
    expect(screen.getByText(/approved for SongKeyFinder/)).toBeInTheDocument();
  });

  it("explains when saved songs are unavailable", () => {
    authMocks.status = "unconfigured";
    renderPage();
    expect(screen.getByText("Saved Songs is not configured in this environment yet.")).toBeInTheDocument();
  });
});
