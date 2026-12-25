import { useState } from "react";
import { Button } from "@/components/ui/button";
import { requestSongRecovery } from "@/lib/song-bulletin-audit";
import { SongAuditSnapshot } from "./SongAuditSnapshot";
import type { SongAudit } from "@/lib/song-bulletin";

export function SongAuditEntry({
  entry,
  refresh,
}: {
  entry: SongAudit;
  refresh: () => void;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const request = async () => {
    setBusy(true);
    try {
      await requestSongRecovery(entry.audit_id, "");
      refresh();
    } catch {
      setError("Could not request recovery. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <article className="space-y-3 rounded-lg border border-border p-4">
      <p>
        {entry.action} · {new Date(entry.occurred_at).toLocaleString()}
      </p>
      <SongAuditSnapshot id={entry.audit_id} />
      {entry.action === "merged" && (
        <Button
          variant="outline"
          disabled={busy || entry.recovery_requested}
          onClick={() => void request()}
        >
          {entry.recovery_requested
            ? "Recovery requested"
            : "Request reviewed recovery"}
        </Button>
      )}
      {error && <p role="alert">{error}</p>}
    </article>
  );
}
