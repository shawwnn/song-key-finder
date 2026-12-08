import { AuthControl } from "@/components/auth/AuthControl";
import { AdminSavedSongsList } from "@/components/saved-songs/AdminSavedSongsList";
import { useAuth } from "@/auth/AuthProvider";

export default function AdminSavedSongs() {
  const { status, isAdmin } = useAuth();
  const content =
    status === "unconfigured"
      ? {
          eyebrow: "Administration",
          title: "Admin unavailable",
          description: "Administration is not configured in this environment yet.",
          action: null,
        }
      : status === "loading"
        ? {
            eyebrow: "Administration",
            title: "Checking admin access",
            description: "Verifying your current permissions…",
            action: null,
          }
        : status === "signedOut"
          ? {
              eyebrow: "Administration",
              title: "Sign in to continue",
              description: "An approved administrator account is required to manage saved songs.",
              action: <AuthControl />,
            }
          : status === "accessDenied"
            ? {
                eyebrow: "Administration",
                title: "Admin access unavailable",
                description: "This account is not approved for SongKeyFinder administration.",
                action: null,
              }
            : !isAdmin
              ? {
                  eyebrow: "Administration",
                  title: "Admin access required",
                  description: "Your account can use SongKeyFinder, but it cannot manage other users’ saved songs.",
                  action: null,
                }
              : {
                  eyebrow: "Administration",
                  title: "Saved-song administration",
                  description: "Review and correct saved songs while preserving each user’s ownership.",
                  action: <AdminSavedSongsList />,
                };

  return (
    <section className="mx-auto w-full max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">{content.eyebrow}</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
        {content.title}
      </h1>
      <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground">{content.description}</p>
      {content.action ? <div className="mt-8">{content.action}</div> : null}
    </section>
  );
}
