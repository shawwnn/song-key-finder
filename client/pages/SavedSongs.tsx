import { useAuth } from "@/auth/AuthProvider";

export default function SavedSongs() {
  const { status } = useAuth();
  const signedOut = status === "signedOut";

  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">
        Your library
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
        Saved Songs
      </h1>
      <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
        {signedOut
          ? "Sign in with Google to keep your own song keys here."
          : "Your saved song keys will appear here."}
      </p>
    </section>
  );
}
