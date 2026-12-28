import type { Session, User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { supabase } from "@/lib/supabase";
import { buildAuthRedirectUrl } from "./auth-redirect";
import { consumeAuthCallbackError } from "./auth-callback-error";
import { verifyAccess } from "./verify-access";

export type AuthStatus =
  "unconfigured" | "loading" | "signedOut" | "signedIn" | "accessDenied";

interface AuthActionResult {
  error?: string;
}

interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  isAdmin: boolean;
  authError: string | null;
  retryAuth: () => void;
  signInWithGoogle: (returnPath?: string) => Promise<AuthActionResult>;
  signOut: () => Promise<AuthActionResult>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function stateFromSession(
  session: Session | null,
  isAdmin = false,
): Pick<AuthContextValue, "status" | "user" | "isAdmin"> {
  return session?.user
    ? { status: "signedIn", user: session.user, isAdmin }
    : { status: "signedOut", user: null, isAdmin: false };
}

async function readAdminStatus(): Promise<boolean> {
  if (!supabase || typeof supabase.rpc !== "function") return false;
  try {
    const { data, error } = await supabase.rpc(
      "current_user_is_saved_song_admin",
    );
    return !error && data === true;
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const previousUserId = useRef<string | null>(null);
  const deniedSession = useRef(false);
  const retryRef = useRef<() => void>(() => {});
  const [authError, setAuthError] = useState<string | null>(null);
  const [authState, setAuthState] = useState<
    Pick<AuthContextValue, "status" | "user" | "isAdmin">
  >(
    supabase
      ? { status: "loading", user: null, isAdmin: false }
      : { status: "unconfigured", user: null, isAdmin: false },
  );

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    let revision = 0;
    let hasSession = false;
    let pendingToken: string | null = null;
    let verifiedToken: string | null = null;
    let verification: AbortController | null = null;
    const url = new URL(window.location.href);
    const isAuthReturn =
      url.searchParams.has("code") ||
      new URLSearchParams(url.hash.slice(1)).has("access_token");
    const callbackError = consumeAuthCallbackError();
    if (callbackError) setAuthError(callbackError);

    const applySession = async (session: Session | null) => {
      if (!active) return;
      hasSession = Boolean(session?.user);
      const token = session?.access_token ?? null;
      // Supabase can emit INITIAL_SESSION and return the same session from getSession.
      if (token && (token === pendingToken || token === verifiedToken)) return;
      const request = ++revision;
      verification?.abort();
      verification = null;
      pendingToken = null;
      verifiedToken = null;
      const nextUserId = session?.user?.id ?? null;
      if (previousUserId.current !== nextUserId) {
        for (const key of [
          "saved-songs", "community-verification", "key-reviews", "personal-key-reviews",
          "song-view", "song-post-matches", "admin-saved-songs", "admin-song-leaders",
          "admin-bulletin-draft-count", "song-audit", "song-audit-entry", "song-bulletin", "song-preview",
        ]) queryClient.removeQueries({ queryKey: [key] });
        previousUserId.current = nextUserId;
      }
      if (!session?.user) {
        setAuthState(
          deniedSession.current
            ? { status: "accessDenied", user: null, isAdmin: false }
            : { status: "signedOut", user: null, isAdmin: false },
        );
        return;
      }
      setAuthError(null);
      setAuthState({ status: "loading", user: null, isAdmin: false });
      const controller = new AbortController();
      verification = controller;
      pendingToken = token;
      const timeout = window.setTimeout(() => controller.abort(), 65_000);
      try {
        const access = await verifyAccess(session.access_token, controller.signal);
        if (!active || request !== revision) return;
        if (access === "allowed") {
          verifiedToken = token;
          // Admin lookup must not block a verified user's sign-in.
          setAuthState(stateFromSession(session));
          const isAdmin = await readAdminStatus();
          if (active && request === revision)
            setAuthState(stateFromSession(session, isAdmin));
        } else if (access === "denied") {
          deniedSession.current = true;
          setAuthState({ status: "accessDenied", user: null, isAdmin: false });
          try {
            await supabase.auth.signOut({ scope: "local" });
          } catch {
            // Keep the access-denied state visible.
          }
        } else {
          setAuthState({ status: "signedOut", user: null, isAdmin: false });
          setAuthError(
            access === "unauthorized"
              ? "Your session could not be verified. Sign in again or retry."
              : access === "unavailable"
              ? "The sign-in service is unavailable. Please retry."
              : "The sign-in service could not be reached. Please retry.",
          );
        }
      } catch {
        if (active && request === revision) {
          setAuthState({ status: "signedOut", user: null, isAdmin: false });
          setAuthError(
            "The sign-in service could not be reached. Please retry.",
          );
        }
      } finally {
        window.clearTimeout(timeout);
        if (request === revision) {
          pendingToken = null;
          verification = null;
        }
      }
    };

    const restore = async () => {
      const request = revision;
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!active || request !== revision) return;
        if (error) throw error;
        await applySession(data.session);
      } catch {
        if (active && request === revision) {
          setAuthState({ status: "signedOut", user: null, isAdmin: false });
          setAuthError(
            "Your session could not be restored. Please retry or sign in again.",
          );
        }
      }
    };
    // getSession() can return an empty session after a failed OAuth exchange.
    // Inspect the SDK initialization result on a callback to surface that failure.
    if (isAuthReturn && !callbackError) {
      void supabase.auth
        .initialize()
        .then(({ error }) => {
          if (active && error && !hasSession) {
            setAuthError(
              "Google sign-in could not be completed. Please try again.",
            );
          }
        })
        .catch(() => {
          if (active && !hasSession) {
            setAuthError(
              "Google sign-in could not be completed. Please try again.",
            );
          }
        });
    }
    retryRef.current = () => {
      setAuthError(null);
      void restore();
    };
    void restore();
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      void applySession(session);
    });
    return () => {
      active = false;
      revision++;
      verification?.abort();
      retryRef.current = () => {};
      data.subscription.unsubscribe();
    };
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...authState,
      authError,
      retryAuth: () => retryRef.current(),
      async signInWithGoogle(returnPath = "/saved-songs") {
        if (!supabase)
          return { error: "Google sign-in is not configured yet." };
        deniedSession.current = false;
        const redirectTo = buildAuthRedirectUrl(
          returnPath,
          window.location.origin,
        );
        setAuthError(null);
        try {
          const { error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo, queryParams: { prompt: "select_account" } },
          });
          return error ? { error: "Google sign-in could not be started." } : {};
        } catch {
          return {
            error: "Google sign-in could not be started. Please try again.",
          };
        }
      },
      async signOut() {
        if (!supabase)
          return { error: "Google sign-in is not configured yet." };
        try {
          const { error } = await supabase.auth.signOut();
          if (!error) setAuthError(null);
          return error ? { error: "Sign out could not be completed." } : {};
        } catch {
          return {
            error: "Sign out could not be completed. Please try again.",
          };
        }
      },
    }),
    [authState, authError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
