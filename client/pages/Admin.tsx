import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { AuthControl } from "@/components/auth/AuthControl";
import { AdminSection } from "@/components/admin/AdminSection";
import { AdminCommunityReviewers } from "@/components/auth/AdminCommunityReviewers";
import { AppAccessAdmin } from "@/components/auth/AppAccessAdmin";
import { AdminBulletin } from "@/components/bulletin/AdminBulletin";

export default function Admin() {
  const { status, isAdmin } = useAuth();

  if (status === "signedOut")
    return (
      <section className="mx-auto max-w-3xl px-5 py-16">
        <AuthControl />
      </section>
    );

  if (status !== "signedIn" || !isAdmin)
    return (
      <section className="mx-auto max-w-3xl px-5 py-16">
        <h1 className="text-3xl font-semibold">Admin access required</h1>
      </section>
    );

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-5 py-10 sm:px-8">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-semibold">Admin</h1>
        <p className="text-sm text-muted-foreground">
          Manage reviews and access.
        </p>
      </header>
      <div className="space-y-3">
        <Link
          id="song-duplicates"
          to="/admin/song-duplicates"
          className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-5 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <span>
            <span className="block font-display text-lg font-semibold">
              Song duplicates
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">
              Review possible duplicate songs and their history.
            </span>
          </span>
          <ArrowUpRight
            className="size-5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </Link>
        <AdminSection
          id="application-access"
          title="Application access"
          description="Manage who can sign in."
        >
          <AppAccessAdmin />
        </AdminSection>
        <AdminSection
          id="key-reviewers"
          title="Key reviewers"
          description="Manage who can confirm musical keys."
        >
          <AdminCommunityReviewers />
        </AdminSection>
        <AdminSection
          id="bulletin-review"
          title="Bulletin review"
          description="Approve updates for What's New."
        >
          <AdminBulletin />
        </AdminSection>
      </div>
      <Link
        to="/admin/advanced"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        Advanced tools <ArrowUpRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
