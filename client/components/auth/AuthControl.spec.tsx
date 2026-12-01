// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

const authMocks = vi.hoisted(() => ({
  signInWithGoogle: vi.fn(),
  signOut: vi.fn(),
  state: {
    status: "signedOut" as "unconfigured" | "loading" | "signedOut" | "signedIn" | "accessDenied",
  },
  user: null as { email?: string; user_metadata?: { full_name?: string; name?: string } } | null,
}));

vi.mock("@/auth/AuthProvider", () => ({
  useAuth: () => ({
    ...authMocks.state,
    user: authMocks.user,
    signInWithGoogle: authMocks.signInWithGoogle,
    signOut: authMocks.signOut,
  }),
}));

import { AuthControl } from "./AuthControl";

function renderControl(path = "/analyze?source=header") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthControl />
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  authMocks.state.status = "signedOut";
  authMocks.user = null;
  vi.clearAllMocks();
});

describe("AuthControl", () => {
  it("does not promise sign-in when Supabase is unconfigured", () => {
    authMocks.state.status = "unconfigured";
    const view = renderControl();
    expect(view.container).toBeEmptyDOMElement();
  });

  it("shows a disabled session check while authentication restores", () => {
    authMocks.state.status = "loading";
    renderControl();
    expect(screen.getByRole("button", { name: "Checking sign-in status" })).toBeDisabled();
  });

  it("starts Google sign-in with the current local route", async () => {
    authMocks.signInWithGoogle.mockResolvedValue({});
    renderControl();
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => {
      expect(authMocks.signInWithGoogle).toHaveBeenCalledWith("/analyze?source=header");
    });
  });

  it("shows a retryable error when sign-in cannot start", async () => {
    authMocks.signInWithGoogle.mockResolvedValue({ error: "Google sign-in could not be started." });
    renderControl();
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Google sign-in could not be started.");
    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
  });

  it("signs out an authenticated user", async () => {
    authMocks.state.status = "signedIn";
    authMocks.user = { email: "shangel.lapuz@gmail.com", user_metadata: { full_name: "Shawn Logan Angelo Lapuz" } };
    authMocks.signOut.mockResolvedValue({});
    renderControl("/");
    expect(screen.getByText("Shawn Logan Angelo Lapuz")).toBeInTheDocument();
    expect(screen.getByText("shangel.lapuz@gmail.com")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    await waitFor(() => expect(authMocks.signOut).toHaveBeenCalledOnce());
  });

  it("shows an access-denied message with a retry action in the navbar", async () => {
    authMocks.state.status = "accessDenied";
    authMocks.signInWithGoogle.mockResolvedValue({});
    renderControl();
    expect(screen.getByRole("alert")).toHaveTextContent("not approved");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => {
      expect(authMocks.signInWithGoogle).toHaveBeenCalledWith("/analyze?source=header");
    });
  });
});
