import { useAuth } from "@/auth/AuthProvider";
import { AuthControl } from "@/components/auth/AuthControl";
import { AddSavedSongForm } from "@/components/saved-songs/AddSavedSongForm";
import { SavedSongsList } from "@/components/saved-songs/SavedSongsList";
import { useQueryClient } from "@tanstack/react-query";
import { posterDisplayName } from "@/lib/poster-name";

export default function SavedSongs() {
  const { status, user } = useAuth();
  const queryClient = useQueryClient();
  const content = {
    unconfigured: {
      eyebrow: "Your library",
      title: "Saved Songs",
      description: "Saved Songs is not configured in this environment yet.",
      action: null,
    },
    loading: {
      eyebrow: "Your library",
      title: "Saved Songs",
      description: "Checking your saved library…",
      action: null,
    },
    signedOut: {
      eyebrow: "Your library",
      title: "Keep your song keys close",
      description: "Sign in with Google to keep your own song keys here.",
      action: <AuthControl />,
    },
    accessDenied: {
      eyebrow: "Your library",
      title: "Saved Songs unavailable",
      description: "Use the Sign in button above to choose a Google account approved for SongKeyFinder.",
      action: null,
    },
    signedIn: {
      eyebrow: "Your library",
      title: "Saved Songs",
      description: "Your saved song keys will appear here.",
      action: user ? (
        <>
          <SavedSongsList userId={user.id} posterName={posterDisplayName(user)} />
          <AddSavedSongForm
            userId={user.id}
            onSaved={() => void queryClient.invalidateQueries({ queryKey: ["saved-songs", user.id] })}
          />
        </>
      ) : null,
    },
  }[status];

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">
        {content.eyebrow}
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
        {content.title}
      </h1>
      <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
        {content.description}
      </p>
      {content.action ? <div className="mt-8">{content.action}</div> : null}
    </section>
  );
}
