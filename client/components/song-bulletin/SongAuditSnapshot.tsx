import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { readSongAuditEntry } from "@/lib/song-bulletin-audit";

export function SongAuditSnapshot({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const snapshot = useQuery({
    queryKey: ["song-audit-entry", id],
    queryFn: () => readSongAuditEntry(id),
    enabled: open,
  });
  return (
    <div>
      <Button variant="outline" onClick={() => setOpen(!open)}>
        {open ? "Hide" : "View"} snapshot
      </Button>
      {open && snapshot.isLoading && <p>Loading snapshot…</p>}
      {open && snapshot.isError && <p role="alert">Could not load snapshot.</p>}
      {open && snapshot.data && (
        <pre className="max-h-80 overflow-auto text-xs">
          {JSON.stringify(snapshot.data, null, 2)}
        </pre>
      )}
    </div>
  );
}
