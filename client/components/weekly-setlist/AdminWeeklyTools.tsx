import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminSection } from "@/components/admin/AdminSection";
import AdminSetlistTools from "./AdminSetlistTools";
import { AdminServiceCreator } from "./AdminServiceCreator";
import { getSetlist } from "@/lib/setlist-edit-api";
import type { SetlistView } from "@shared/weekly-setlist-edit";

function SelectedServiceTools({ id }: { id: string }) {
  const [view, setView] = useState<SetlistView | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setView(null);
    setError("");
    void getSetlist(id)
      .then((data) => {
        if (active) setView(data.setlist);
      })
      .catch(() => {
        if (active) setError("Service tools could not be loaded.");
      });
    return () => {
      active = false;
    };
  }, [id, retry]);

  if (error)
    return (
      <p role="alert">
        {error}{" "}
        <button
          type="button"
          className="text-primary underline"
          onClick={() => setRetry((n) => n + 1)}
        >
          Retry
        </button>
      </p>
    );
  if (!view) return <p role="status">Loading service tools…</p>;
  return <AdminSetlistTools setlist={view} />;
}

export function AdminWeeklyTools({ serviceId }: { serviceId?: string }) {
  const navigate = useNavigate();
  return (
    <section aria-label="Service administration" className="space-y-3">
      <AdminSection
        title="Create service setlist"
        description="Start a setlist for a team and date."
      >
        <AdminServiceCreator
          onCreated={(id) => navigate(`/weekly-setlist/${id}`)}
        />
      </AdminSection>
      <AdminSection
        title="Manage service team"
        description="Manage roster, repertoire, and service corrections."
      >
        {serviceId ? (
          <SelectedServiceTools key={serviceId} id={serviceId} />
        ) : (
          <p className="text-sm text-muted-foreground">
            Select a saved service first.
          </p>
        )}
      </AdminSection>
    </section>
  );
}
