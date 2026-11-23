// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

const authMocks = vi.hoisted(() => ({
  signInWithGoogle: vi.fn(),
  signOut: vi.fn(),
  state: {
    status: "signedOut" as "unconfigured" | "loading" | "signedOut" | "signedIn",
  },
}));

vi.mock("@/auth/AuthProvider", () => ({
  useAuth: () => ({
    ...authMocks.state,
    user: null,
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
  authMocks.state.status = "signedOut";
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
    authMocks.signOut.mockResolvedValue({});
    renderControl("/");
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    await waitFor(() => expect(authMocks.signOut).toHaveBeenCalledOnce());
  });
});
