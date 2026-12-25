import { useEffect, useState } from "react";
import { ArrowUpRight, CircleAlert } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "@/auth/AuthProvider";
import { AuthControl } from "@/components/auth/AuthControl";
import { AdminSection } from "@/components/admin/AdminSection";
import { AdminCommunityReviewers } from "@/components/auth/AdminCommunityReviewers";
import { AppAccessAdmin } from "@/components/auth/AppAccessAdmin";
import { AdminBulletin } from "@/components/bulletin/AdminBulletin";
import AdminSetlistTools from "@/components/weekly-setlist/AdminSetlistTools";
import { AdminServiceCreator } from "@/components/weekly-setlist/AdminServiceCreator";
import { ServicePicker } from "@/components/weekly-setlist/ServicePicker";
import { getSetlist } from "@/lib/setlist-edit-api";
import { useSongBulletinCount } from "@/lib/use-song-bulletin-count";
import type { SetlistView } from "@shared/weekly-setlist-edit";

const links = [
  {
    title: "Song duplicates",
    description: "Review possible duplicate songs and their history.",
    to: "/admin/song-duplicates",
  },
  {
    title: "Saved songs",
    description: "Manage saved-song records.",
    to: "/admin/saved-songs",
  },
  {
    title: "Song leader corrections",
    description: "Correct historical leader assignments.",
    to: "/admin/song-leaders",
  },
];

export default function Admin() {
  const { status, isAdmin } = useAuth();
  const navigate = useNavigate();
  const count = useSongBulletinCount(status === "signedIn" && isAdmin);
  const [setlist, setSetlist] = useState<SetlistView | null>(null);

  useEffect(() => {
    if (status === "signedIn" && isAdmin) {
      let active = true;
      void getSetlist()
        .then((data) => {
          if (active) setSetlist(data.setlist);
        })
        .catch(() => {
          if (active) setSetlist(null);
        });
      return () => {
        active = false;
      };
    }
  }, [status, isAdmin]);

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
    <div className="mx-auto w-full max-w-4xl space-y-8 px-5 py-10 sm:px-8">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-semibold">Admin</h1>
        <p className="text-sm text-muted-foreground">
          Manage services, song records, and application access.
        </p>
      </header>

      {count > 0 && (
        <section aria-labelledby="attention-heading" className="space-y-3">
          <h2
            id="attention-heading"
            className="font-display text-xl font-semibold"
          >
            Needs attention
          </h2>
          <Link
            to="/admin/song-duplicates"
            className="flex items-center gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4 text-warning focus-visible:outline-2 focus-visible:outline-ring"
          >
            <CircleAlert className="size-5 shrink-0" aria-hidden="true" />
            <span className="flex-1">
              <span className="block font-semibold">Song duplicates</span>
              <span className="text-sm">
                {count} {count === 1 ? "concern" : "concerns"} to review
              </span>
            </span>
            <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
          </Link>
        </section>
      )}

      <section aria-labelledby="services-heading" className="space-y-3">
        <h2
          id="services-heading"
          className="font-display text-xl font-semibold"
        >
          Service workspace
        </h2>
        <AdminSection
          title="Manage a service"
          description="Choose a service and manage its team and repertoire."
          initiallyOpen
        >
          <ServicePicker />
          {setlist?.id && setlist.teamId ? (
            <AdminSetlistTools setlist={setlist} />
          ) : (
            <p className="text-sm text-muted-foreground">
              Open a saved weekly setlist before managing its admin tools.
            </p>
          )}
        </AdminSection>
        <AdminSection
          title="Create service setlist"
          description="Start a setlist for a team and date."
        >
          <AdminServiceCreator
            onCreated={(id) => navigate(`/weekly-setlist/${id}`)}
          />
        </AdminSection>
      </section>

      <section aria-labelledby="songs-heading" className="space-y-3">
        <h2 id="songs-heading" className="font-display text-xl font-semibold">
          Song administration
        </h2>
        <div className="divide-y divide-border rounded-xl border border-border bg-card">
          {links.map(({ title, description, to }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-3 p-4 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring sm:p-5"
            >
              <span className="flex-1">
                <span className="block font-medium">{title}</span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {description}
                </span>
              </span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground"
              />
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="settings-heading" className="space-y-3">
        <h2
          id="settings-heading"
          className="font-display text-xl font-semibold"
        >
          Access and updates
        </h2>
        <AdminSection
          title="Bulletin review"
          description="Review drafts for the public What's New bulletin."
        >
          <AdminBulletin />
        </AdminSection>
        <AdminSection
          title="Application access"
          description="Manage who can sign in."
        >
          <AppAccessAdmin />
        </AdminSection>
        <AdminSection
          title="Key reviewers"
          description="Manage community key reviewer access."
        >
          <AdminCommunityReviewers />
        </AdminSection>
      </section>
    </div>
  );
}
