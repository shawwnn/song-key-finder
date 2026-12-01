import { LogIn, LogOut } from "lucide-react";
import { useState } from "react";
import { useLocation } from "react-router-dom";

import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";

export function AuthControl() {
  const { status, signInWithGoogle, signOut } = useAuth();
  const location = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const returnPath = `${location.pathname}${location.search}${location.hash}`;

  async function handleSignIn() {
    setIsSubmitting(true);
    setError(null);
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
      <Button variant="ghost" size="sm" disabled aria-label="Checking sign-in status">
        Checking session…
      </Button>
    );
  }

  if (status === "accessDenied") {
    return (
      <p role="alert" className="text-right text-xs text-destructive">
        This Google account is not approved for SongKeyFinder.
      </p>
    );
  }

  const signedIn = status === "signedIn";

  return (
    <div className="relative">
      <Button
        variant={signedIn ? "ghost" : "secondary"}
        size="sm"
        className="px-2 sm:px-3.5"
        disabled={isSubmitting}
        onClick={signedIn ? handleSignOut : handleSignIn}
      >
        {signedIn ? <LogOut aria-hidden="true" /> : <LogIn aria-hidden="true" />}
        {isSubmitting ? (signedIn ? "Signing out…" : "Signing in…") : signedIn ? "Sign out" : "Sign in"}
      </Button>
      {error ? (
        <p role="alert" className="absolute right-0 top-full mt-2 w-56 text-right text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
