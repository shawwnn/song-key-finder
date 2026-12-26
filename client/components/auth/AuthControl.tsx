import { LogIn, LogOut } from "lucide-react";
import { useState } from "react";
import { useLocation } from "react-router-dom";

import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { useApiReadiness, warmApi } from "@/lib/api-readiness";

export function AuthControl() {
  const { status, user, signInWithGoogle, signOut } = useAuth();
  const location = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const apiReadiness = useApiReadiness();

  const returnPath = `${location.pathname}${location.search}${location.hash}`;

  async function handleSignIn() {
    setIsSubmitting(true);
    setError(null);
    await warmApi();
    const result = await signInWithGoogle(returnPath);
    if (result.error) {
      setError(result.error);
      setIsSubmitting(false);
    }
  }

  async function handleSignOut() {
    setIsSubmitting(true);
    setError(null);
    const result = await signOut();
    if (result.error) setError(result.error);
    setIsSubmitting(false);
  }

  if (status === "unconfigured") return null;

  if (status === "loading") {
    return (
      <Button
        variant="ghost"
        size="sm"
        disabled
        aria-label="Checking sign-in status"
      >
        Checking session…
      </Button>
    );
  }

  const signedIn = status === "signedIn";
  const preparingSignIn = !signedIn && apiReadiness === "warming";

  return (
    <div
      className="relative flex w-full max-w-full flex-wrap items-center lg:w-auto lg:flex-nowrap"
      style={{ columnGap: "0.5rem", rowGap: "0.25rem" }}
    >
      {signedIn ? (
        <div
          className="block min-w-0 text-right leading-tight"
          aria-label="Signed-in account"
        >
          <p className="max-w-32 truncate text-xs font-medium text-foreground sm:max-w-44">
            {user?.user_metadata?.full_name ??
              user?.user_metadata?.name ??
              "Signed-in account"}
          </p>
          <p className="max-w-32 truncate text-[11px] text-muted-foreground sm:max-w-44">
            {user?.email ?? ""}
          </p>
        </div>
      ) : null}
      <Button
        variant={signedIn ? "ghost" : "secondary"}
        size="sm"
        className="shrink-0 px-2 sm:px-3.5"
        disabled={isSubmitting || preparingSignIn}
        onClick={signedIn ? handleSignOut : handleSignIn}
      >
        {signedIn ? (
          <LogOut aria-hidden="true" />
        ) : (
          <LogIn aria-hidden="true" />
        )}
        {preparingSignIn
          ? "Preparing sign-in…"
          : isSubmitting
          ? signedIn
            ? "Signing out…"
            : "Signing in…"
          : signedIn
            ? "Sign out"
            : "Sign in"}
      </Button>
      {error ? (
        <p
          role="alert"
          className="min-w-0 flex-1 text-right text-xs text-destructive"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
