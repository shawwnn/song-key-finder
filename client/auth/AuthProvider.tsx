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
import { apiUrl } from "@/lib/api-url";
import type { AuthAccessResponse } from "@shared/api";
import { buildAuthRedirectUrl } from "./auth-redirect";

export type AuthStatus = "unconfigured" | "loading" | "signedOut" | "signedIn" | "accessDenied";

interface AuthActionResult {
  error?: string;
}

interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  isAdmin: boolean;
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
    const { data, error } = await supabase.rpc("current_user_is_saved_song_admin");
    return !error && data === true;
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const previousUserId = useRef<string | null>(null);
  const deniedSession = useRef(false);
  const [authState, setAuthState] = useState<Pick<AuthContextValue, "status" | "user" | "isAdmin">>(
    supabase
      ? { status: "loading", user: null, isAdmin: false }
      : { status: "unconfigured", user: null, isAdmin: false },
  );

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const applySession = async (session: Session | null) => {
      if (!active) return;
      const nextUserId = session?.user?.id ?? null;
      if (previousUserId.current !== nextUserId) {
        queryClient.removeQueries({ queryKey: ["saved-songs"] });
        previousUserId.current = nextUserId;
      }
      if (!session?.user) {
        if (deniedSession.current) {
          setAuthState({ status: "accessDenied", user: null, isAdmin: false });
          return;
        }
        setAuthState({ status: "signedOut", user: null, isAdmin: false });
        return;
      }
      setAuthState({ status: "loading", user: null, isAdmin: false });
      try {
        const response = await fetch(apiUrl("/api/auth/access"), {
          headers: { authorization: `Bearer ${session.access_token}` },
        });
        const access = (await response.json()) as AuthAccessResponse;
        if (!active) return;
        if (access.allowed) {
          const isAdmin = await readAdminStatus();
          if (active) setAuthState(stateFromSession(session, isAdmin));
        } else {
          deniedSession.current = true;
          setAuthState({ status: "accessDenied", user: null, isAdmin: false });
          try {
            await supabase.auth.signOut();
          } catch {
            // Keep the access-denied state visible even if Safari interrupts sign-out.
          }
        }
      } catch {
        if (active) {
          setAuthState(
            deniedSession.current
              ? { status: "accessDenied", user: null, isAdmin: false }
              : { status: "signedOut", user: null, isAdmin: false },
          );
        }
      }
    };

    void supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        if (active) {
          setAuthState(
            deniedSession.current
              ? { status: "accessDenied", user: null, isAdmin: false }
              : { status: "signedOut", user: null, isAdmin: false },
          );
        }
        return;
      }
      void applySession(data.session);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      void applySession(session);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...authState,
      async signInWithGoogle(returnPath = "/saved-songs") {
        if (!supabase) return { error: "Google sign-in is not configured yet." };
        deniedSession.current = false;
        const redirectTo = buildAuthRedirectUrl(
          returnPath,
          window.location.origin,
        );
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo,
            queryParams: { prompt: "select_account" },
          },
        });
        return error ? { error: "Google sign-in could not be started." } : {};
      },
      async signOut() {
        if (!supabase) return { error: "Google sign-in is not configured yet." };
        const { error } = await supabase.auth.signOut();
        return error ? { error: "Sign out could not be completed." } : {};
      },
    }),
    [authState],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
