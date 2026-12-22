import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Card } from "@/components/ui/card";
import { useAuth } from "@/auth/AuthProvider";
import { AuthControl } from "@/components/auth/AuthControl";
import AdminSetlistTools from "@/components/weekly-setlist/AdminSetlistTools";
import { readWeeklySetlist } from "@/lib/weekly-setlist-repository";

const tools = [
  [
    "Team members",
    "Manage the singers available for weekly assignments.",
    "#team-members",
  ],
  [
    "Leader assignments",
    "Choose the Praise and Worship leaders for the saved week.",
    "#leader-assignments",
  ],
  [
    "Repertoire",
    "Manage the official songs available to the team.",
    "#repertoire",
  ],
  ["Corrections", "Record what changed after the service.", "#corrections"],
] as const;

export default function Admin() {
  const { status, isAdmin } = useAuth();
  const [setlist, setSetlist] =
    useState<Awaited<ReturnType<typeof readWeeklySetlist>>>(null);
  useEffect(() => void readWeeklySetlist().then(setSetlist), []);
  if (status === "signedOut")
    return (
      <section className="mx-auto max-w-3xl px-5 py-16">
        <AuthControl />
      </section>
    );
  if (status !== "signedIn" || !isAdmin) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-16">
        <h1 className="text-3xl font-semibold">Admin access required</h1>
      </section>
    );
  }
  return (
    <section className="mx-auto w-full max-w-4xl space-y-6 px-5 py-12 sm:px-8">
      <div>
        <p className="text-sm text-primary">Administration</p>
        <h1 className="font-display text-3xl font-semibold">Admin</h1>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {tools.map(([title, description, hash]) => (
          <Link key={title} to={`/admin${hash}`}>
            <Card className="h-full p-5 hover:border-primary/60">
              <h2 className="font-semibold">{title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {description}
              </p>
            </Card>
          </Link>
        ))}
      </div>
      <Link className="text-sm text-primary underline" to="/admin/song-leaders">
        Historical Song Leader corrections
      </Link>
      <Link to="/admin/song-duplicates">
        <Card className="p-5 hover:border-primary/60">
          <h2 className="font-semibold">Song duplicate bulletin</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Review possible duplicates and resolution history across teams.
          </p>
        </Card>
      </Link>
      <Link className="text-sm text-primary underline" to="/admin/saved-songs">
        Saved-song administration
      </Link>
      {setlist?.id && setlist.teamId ? (
        <AdminSetlistTools
          setlist={setlist}
          onRefresh={() => void readWeeklySetlist().then(setSetlist)}
        />
      ) : (
        <p className="text-sm text-muted-foreground">
          Open a saved weekly setlist before managing its admin tools.
        </p>
      )}
    </section>
  );
}
