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
  if (status === "signedOut") return <AuthControl />;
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
