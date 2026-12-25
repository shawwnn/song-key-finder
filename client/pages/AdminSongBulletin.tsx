import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { AuthControl } from "@/components/auth/AuthControl";
import { Button } from "@/components/ui/button";
import { SongOpenBulletin } from "@/components/song-bulletin/SongOpenBulletin";
import { SongAuditHistory } from "@/components/song-bulletin/SongAuditHistory";

function BulletinContent() {
  const [history, setHistory] = useState(false);
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button
          variant={history ? "outline" : "default"}
          onClick={() => setHistory(false)}
        >
          Open concerns
        </Button>
        <Button
          variant={history ? "default" : "outline"}
          onClick={() => setHistory(true)}
        >
          Resolution history
        </Button>
      </div>
      {history ? <SongAuditHistory /> : <SongOpenBulletin />}
    </>
  );
}

export default function AdminSongBulletin() {
  const { status, isAdmin } = useAuth();
  if (status === "loading") return <p role="status">Checking admin access…</p>;
  if (status === "unconfigured")
    return <p>Administration is not configured.</p>;
  if (status === "signedOut")
    return (
      <section className="space-y-4 p-6">
        <h1 className="text-2xl font-semibold">Sign in to continue</h1>
        <AuthControl />
      </section>
    );
  if (status !== "signedIn" || !isAdmin) return <p>Admin access required.</p>;
  return (
    <section className="mx-auto w-full max-w-4xl space-y-6 px-5 py-12 sm:px-8">
      <Link to="/admin" className="text-sm text-primary underline">
        Back to admin
      </Link>
      <h1 className="font-display text-3xl font-semibold">
        Song duplicate bulletin
      </h1>
      <p className="text-muted-foreground">
        Review possible duplicates across all teams.
      </p>
      <BulletinContent />
    </section>
  );
}
