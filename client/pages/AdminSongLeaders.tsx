import { Link } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { AuthControl } from "@/components/auth/AuthControl";
import { SongLeaderCorrectionList } from "@/components/song-leader-admin/SongLeaderCorrectionList";

export default function AdminSongLeaders() {
  const { status, isAdmin } = useAuth();
  if (status === "signedOut") return <AuthControl />;
  if (status !== "signedIn" || !isAdmin) return <p>Admin access required.</p>;
  return (
    <section className="mx-auto w-full max-w-4xl space-y-5 px-5 py-12">
      <Link to="/admin" className="text-sm text-primary underline">
        Back to admin
      </Link>
      <h1 className="text-3xl font-semibold">
        Historical Song Leader corrections
      </h1>
      <p className="text-muted-foreground">
        Review past weekly assignments. Corrections are recorded in the audit
        log.
      </p>
      <SongLeaderCorrectionList />
    </section>
  );
}
