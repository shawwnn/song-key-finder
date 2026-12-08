// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import type { Session } from "@supabase/supabase-js";
import { afterEach, describe, expect, it, vi } from "vitest";

const authMocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signInWithOAuth: vi.fn(),
  signOut: vi.fn(),
  rpc: vi.fn(),
  unsubscribe: vi.fn(),
  callback: undefined as
    | ((event: string, session: Session | null) => void)
    | undefined,
}));

vi.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      getSession: authMocks.getSession,
      onAuthStateChange: authMocks.onAuthStateChange,
      signInWithOAuth: authMocks.signInWithOAuth,
      signOut: authMocks.signOut,
    },
    rpc: authMocks.rpc,
  },
}));

import { AuthProvider, useAuth } from "./AuthProvider";

function AuthState() {
  const auth = useAuth();
  return (
    <>
      <p>{`${auth.status}:${auth.user?.id ?? "none"}`}</p>
      <p data-testid="admin-state">{String(auth.isAdmin)}</p>
      <button onClick={() => void auth.signInWithGoogle("/analyze")}>Sign in</button>
    </>
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  authMocks.rpc.mockReset();
  authMocks.callback = undefined;
});

describe("AuthProvider", () => {
  it("restores the session and clears private query state when the user changes", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: async () => ({ allowed: true }) }));
    authMocks.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
    authMocks.onAuthStateChange.mockImplementation((callback) => {
      authMocks.callback = callback;
      return { data: { subscription: { unsubscribe: authMocks.unsubscribe } } };
    });

    const queryClient = new QueryClient();
    const removeQueries = vi.spyOn(queryClient, "removeQueries");
    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AuthState />
        </AuthProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => expect(screen.getByText("signedOut:none")).toBeInTheDocument());

    const session = {
      user: { id: "00000000-0000-4000-8000-000000000001" },
    } as Session;
    act(() => authMocks.callback?.("SIGNED_IN", session));

    await waitFor(() => expect(screen.getByText(`signedIn:${session.user.id}`)).toBeInTheDocument());
    expect(removeQueries).toHaveBeenCalledWith({ queryKey: ["saved-songs"] });
  });

  it("keeps access denied visible after repeated signed-out events", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: async () => ({ allowed: false, code: "AUTH_FORBIDDEN" }) }));
    authMocks.getSession.mockResolvedValue({ data: { session: null }, error: null });
    authMocks.onAuthStateChange.mockImplementation((callback) => {
      authMocks.callback = callback;
      return { data: { subscription: { unsubscribe: authMocks.unsubscribe } } };
    });
    authMocks.signOut.mockResolvedValue({ error: null });

    render(
      <QueryClientProvider client={new QueryClient()}>
        <AuthProvider>
          <AuthState />
        </AuthProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => expect(screen.getByText("signedOut:none")).toBeInTheDocument());
    const session = { user: { id: "00000000-0000-4000-8000-000000000002" }, access_token: "token" } as Session;
    act(() => authMocks.callback?.("SIGNED_IN", session));

    await waitFor(() => expect(screen.getByText("accessDenied:none")).toBeInTheDocument());
    act(() => {
      authMocks.callback?.("SIGNED_OUT", null);
      authMocks.callback?.("SIGNED_OUT", null);
    });

    await waitFor(() => expect(screen.getByText("accessDenied:none")).toBeInTheDocument());
    expect(screen.queryByText("signedOut:none")).not.toBeInTheDocument();
  });

  it("loads admin status without changing the normal auth decision", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: async () => ({ allowed: true }) }));
    authMocks.getSession.mockResolvedValue({ data: { session: null }, error: null });
    authMocks.onAuthStateChange.mockImplementation((callback) => {
      authMocks.callback = callback;
      return { data: { subscription: { unsubscribe: authMocks.unsubscribe } } };
    });
    authMocks.rpc.mockResolvedValue({ data: true, error: null });

    render(
      <QueryClientProvider client={new QueryClient()}>
        <AuthProvider>
          <AuthState />
        </AuthProvider>
      </QueryClientProvider>,
    );

    const session = { user: { id: "00000000-0000-4000-8000-000000000003" }, access_token: "token" } as Session;
    act(() => authMocks.callback?.("SIGNED_IN", session));

    await waitFor(() => expect(screen.getByTestId("admin-state")).toHaveTextContent("true"));
    expect(screen.getByText(`signedIn:${session.user.id}`)).toBeInTheDocument();
  });

  it("unsubscribes from auth events when the provider unmounts", async () => {
    authMocks.getSession.mockResolvedValue({ data: { session: null }, error: null });
    authMocks.onAuthStateChange.mockImplementation((callback) => {
      authMocks.callback = callback;
      return { data: { subscription: { unsubscribe: authMocks.unsubscribe } } };
    });

    const queryClient = new QueryClient();
    const view = render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AuthState />
        </AuthProvider>
      </QueryClientProvider>,
    );
    await waitFor(() => expect(screen.getByText("signedOut:none")).toBeInTheDocument());
    view.unmount();
    expect(authMocks.unsubscribe).toHaveBeenCalledOnce();
  });

  it("asks Google to show account selection when sign-in starts", async () => {
    authMocks.getSession.mockResolvedValue({ data: { session: null }, error: null });
    authMocks.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: authMocks.unsubscribe } },
    });
    authMocks.signInWithOAuth.mockResolvedValue({ error: null });

    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AuthState />
        </AuthProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => expect(screen.getByText("signedOut:none")).toBeInTheDocument());
    screen.getByRole("button", { name: "Sign in" }).click();

    await waitFor(() => {
      expect(authMocks.signInWithOAuth).toHaveBeenCalledWith({
        provider: "google",
        options: {
          redirectTo: "http://localhost:3000/analyze",
          queryParams: { prompt: "select_account" },
        },
      });
    });
  });
});
