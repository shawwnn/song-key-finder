// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import type { Session } from "@supabase/supabase-js";
import { afterEach, describe, expect, it, vi } from "vitest";

const authMocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  initialize: vi.fn(),
  onAuthStateChange: vi.fn(),
  signInWithOAuth: vi.fn(),
  signOut: vi.fn(),
  rpc: vi.fn(),
  unsubscribe: vi.fn(),
  callback: undefined as
    ((event: string, session: Session | null) => void) | undefined,
}));

vi.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      getSession: authMocks.getSession,
      initialize: authMocks.initialize,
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
      {auth.authError && <p role="alert">{auth.authError}</p>}
      <button onClick={auth.retryAuth}>Retry auth</button>
      <p data-testid="admin-state">{String(auth.isAdmin)}</p>
      <button onClick={() => void auth.signInWithGoogle("/analyze")}>
        Sign in
      </button>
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
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ allowed: true }) }),
    );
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

    await waitFor(() =>
      expect(screen.getByText("signedOut:none")).toBeInTheDocument(),
    );

    const session = {
      user: { id: "00000000-0000-4000-8000-000000000001" },
      access_token: "token",
    } as Session;
    act(() => authMocks.callback?.("SIGNED_IN", session));

    await waitFor(() =>
      expect(
        screen.getByText(`signedIn:${session.user.id}`),
      ).toBeInTheDocument(),
    );
    expect(removeQueries).toHaveBeenCalledWith({ queryKey: ["saved-songs"] });
  });

  it("keeps access denied visible after repeated signed-out events", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 403,
        json: async () => ({ allowed: false, code: "AUTH_FORBIDDEN" }),
      }),
    );
    authMocks.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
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

    await waitFor(() =>
      expect(screen.getByText("signedOut:none")).toBeInTheDocument(),
    );
    const session = {
      user: { id: "00000000-0000-4000-8000-000000000002" },
      access_token: "token",
    } as Session;
    act(() => authMocks.callback?.("SIGNED_IN", session));

    await waitFor(() =>
      expect(screen.getByText("accessDenied:none")).toBeInTheDocument(),
    );
    act(() => {
      authMocks.callback?.("SIGNED_OUT", null);
      authMocks.callback?.("SIGNED_OUT", null);
    });

    await waitFor(() =>
      expect(screen.getByText("accessDenied:none")).toBeInTheDocument(),
    );
    expect(screen.queryByText("signedOut:none")).not.toBeInTheDocument();
  });

  it("shares verification for duplicate events and ignores a response after sign-out", async () => {
    let finish: ((response: unknown) => void) | undefined;
    const fetchMock = vi.fn(() => new Promise((resolve) => { finish = resolve; }));
    vi.stubGlobal("fetch", fetchMock);
    authMocks.getSession.mockResolvedValue({ data: { session: null }, error: null });
    authMocks.onAuthStateChange.mockImplementation((callback) => {
      authMocks.callback = callback;
      return { data: { subscription: { unsubscribe: authMocks.unsubscribe } } };
    });
    const queryClient = new QueryClient();
    const removeQueries = vi.spyOn(queryClient, "removeQueries");
    render(<QueryClientProvider client={queryClient}><AuthProvider><AuthState /></AuthProvider></QueryClientProvider>);
    await screen.findByText("signedOut:none");
    const session = { user: { id: "user" }, access_token: "token" } as Session;
    act(() => {
      authMocks.callback?.("SIGNED_IN", session);
      authMocks.callback?.("INITIAL_SESSION", session);
    });
    expect(fetchMock).toHaveBeenCalledOnce();
    act(() => authMocks.callback?.("SIGNED_OUT", null));
    await act(async () => finish?.({ ok: true, status: 200, json: async () => ({ allowed: true }) }));
    expect(screen.getByText("signedOut:none")).toBeInTheDocument();
    expect(removeQueries).toHaveBeenCalledWith({ queryKey: ["personal-key-reviews"] });
    expect(removeQueries).toHaveBeenCalledWith({ queryKey: ["admin-saved-songs"] });
  });

  it("loads admin status without changing the normal auth decision", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ allowed: true }) }),
    );
    authMocks.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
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

    const session = {
      user: { id: "00000000-0000-4000-8000-000000000003" },
      access_token: "token",
    } as Session;
    act(() => authMocks.callback?.("SIGNED_IN", session));

    await waitFor(() =>
      expect(screen.getByTestId("admin-state")).toHaveTextContent("true"),
    );
    expect(screen.getByText(`signedIn:${session.user.id}`)).toBeInTheDocument();
  });

  it("unsubscribes from auth events when the provider unmounts", async () => {
    authMocks.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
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
    await waitFor(() =>
      expect(screen.getByText("signedOut:none")).toBeInTheDocument(),
    );
    view.unmount();
    expect(authMocks.unsubscribe).toHaveBeenCalledOnce();
  });

  it("asks Google to show account selection when sign-in starts", async () => {
    authMocks.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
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

    await waitFor(() =>
      expect(screen.getByText("signedOut:none")).toBeInTheDocument(),
    );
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

describe("authentication failures", () => {
  it("keeps the session when verification is unavailable and retries successfully", async () => {
    const session = { user: { id: "user" }, access_token: "token" } as Session;
    authMocks.getSession.mockResolvedValue({ data: { session }, error: null });
    authMocks.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: authMocks.unsubscribe } },
    });
    authMocks.rpc.mockResolvedValue({ data: false, error: null });
    const fetchMock = vi.fn().mockResolvedValue({
          ok: false,
          status: 503,
          json: async () => ({ allowed: false, code: "AUTH_UNAVAILABLE" }),
        });
    vi.stubGlobal("fetch", fetchMock);
    render(
      <QueryClientProvider client={new QueryClient()}>
        <AuthProvider>
          <AuthState />
        </AuthProvider>
      </QueryClientProvider>,
    );
    expect(await screen.findByRole("alert", {}, { timeout: 5000 })).toHaveTextContent(
      "sign-in service is unavailable",
    );
    expect(authMocks.signOut).not.toHaveBeenCalled();
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ allowed: true }) });
    screen.getByRole("button", { name: "Retry auth" }).click();
    await screen.findByText("signedIn:user");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("keeps the session when the API returns a loading page instead of JSON", async () => {
    const session = { user: { id: "user" }, access_token: "token" } as Session;
    authMocks.getSession.mockResolvedValue({ data: { session }, error: null });
    authMocks.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: authMocks.unsubscribe } },
    });
    authMocks.rpc.mockResolvedValue({ data: false, error: null });
    const fetchMock = vi.fn().mockResolvedValue({
          ok: true,
          status: 200,
          json: async () => {
            throw new SyntaxError("Unexpected '<'");
          },
        });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <QueryClientProvider client={new QueryClient()}>
        <AuthProvider>
          <AuthState />
        </AuthProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("alert", {}, { timeout: 5000 })).toHaveTextContent(
      "sign-in service could not be reached",
    );
    expect(screen.queryByText(/Unexpected/)).toBeNull();
    expect(authMocks.signOut).not.toHaveBeenCalled();
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ allowed: true }) });
    screen.getByRole("button", { name: "Retry auth" }).click();
    await screen.findByText("signedIn:user");
  });

  it("shows a safe error when session restoration rejects", async () => {
    authMocks.getSession.mockRejectedValue(new Error("private detail"));
    authMocks.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: authMocks.unsubscribe } },
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <AuthProvider>
          <AuthState />
        </AuthProvider>
      </QueryClientProvider>,
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "session could not be restored",
    );
    expect(screen.queryByText(/private detail/)).toBeNull();
  });

  it("returns a friendly error when OAuth startup throws", async () => {
    authMocks.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
    authMocks.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: authMocks.unsubscribe } },
    });
    authMocks.signInWithOAuth.mockRejectedValue(new Error("network"));
    let result: { error?: string } = {};
    function TrySignIn() {
      const auth = useAuth();
      return (
        <button
          onClick={async () => {
            result = await auth.signInWithGoogle();
          }}
        >
          Try
        </button>
      );
    }
    render(
      <QueryClientProvider client={new QueryClient()}>
        <AuthProvider>
          <TrySignIn />
        </AuthProvider>
      </QueryClientProvider>,
    );
    screen.getByRole("button", { name: "Try" }).click();
    await waitFor(() => expect(result.error).toMatch(/could not be started/));
  });

  it("surfaces an OAuth exchange failure even when getSession returns no error", async () => {
    window.history.replaceState({}, "", "/analyze?code=temporary-code");
    authMocks.initialize.mockResolvedValue({
      error: new Error("private exchange detail"),
    });
    authMocks.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
    authMocks.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: authMocks.unsubscribe } },
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <AuthProvider>
          <AuthState />
        </AuthProvider>
      </QueryClientProvider>,
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Google sign-in could not be completed",
    );
    expect(screen.queryByText(/private exchange detail/)).toBeNull();
    window.history.replaceState({}, "", "/");
  });

  it("does not block a verified sign-in on the admin lookup", async () => {
    const session = { user: { id: "user" }, access_token: "token" } as Session;
    authMocks.getSession.mockResolvedValue({ data: { session }, error: null });
    authMocks.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: authMocks.unsubscribe } },
    });
    authMocks.rpc.mockReturnValue(new Promise(() => {}));
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue({ ok: true, json: async () => ({ allowed: true }) }),
    );
    render(
      <QueryClientProvider client={new QueryClient()}>
        <AuthProvider>
          <AuthState />
        </AuthProvider>
      </QueryClientProvider>,
    );
    await screen.findByText("signedIn:user");
  });

  it("shows a cancelled OAuth callback and removes its error parameters", async () => {
    window.history.replaceState(
      {},
      "",
      "/analyze?source=header#error=access_denied&error_description=private",
    );
    authMocks.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
    authMocks.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: authMocks.unsubscribe } },
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <AuthProvider>
          <AuthState />
        </AuthProvider>
      </QueryClientProvider>,
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "cancelled or denied",
    );
    expect(window.location.search).toBe("?source=header");
    expect(window.location.hash).toBe("");
    window.history.replaceState({}, "", "/");
  });
});
