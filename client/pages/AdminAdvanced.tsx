import { Link } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { AuthControl } from "@/components/auth/AuthControl";

export default function AdminAdvanced() {
  const { status, isAdmin } = useAuth();
  if (status === "signedOut") return <AuthControl />;
  if (status !== "signedIn" || !isAdmin) return <p>Admin access required.</p>;

  return (
    <section className="mx-auto w-full max-w-3xl space-y-5 px-5 py-10 sm:px-8">
      <Link to="/admin" className="text-sm text-primary underline">
        Back to admin
      </Link>
      <h1 className="font-display text-3xl font-semibold">Advanced tools</h1>
      <div className="divide-y divide-border rounded-xl border border-border bg-card">
        <Link to="/admin/saved-songs" className="block p-5 hover:bg-muted/40">
          <span className="block font-semibold">Saved songs</span>
          <span className="text-sm text-muted-foreground">
            Review and correct personal saved songs.
          </span>
        </Link>
        <Link to="/admin/song-leaders" className="block p-5 hover:bg-muted/40">
          <span className="block font-semibold">
            Historical leader corrections
          </span>
          <span className="text-sm text-muted-foreground">
            Correct past song leader assignments.
          </span>
        </Link>
      </div>
    </section>
  );
}
