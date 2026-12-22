import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { readSongAudit } from "@/lib/song-bulletin-audit";
import { SongAuditEntry } from "./SongAuditEntry";

export function SongAuditHistory() {
  const [offset, setOffset] = useState(0);
  const audit = useQuery({
    queryKey: ["song-audit", offset],
    queryFn: () => readSongAudit(offset),
  });
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Resolution history</h2>
      {audit.isLoading && <p role="status">Loading history…</p>}
      {audit.isError && <p role="alert">Could not load history.</p>}
      {audit.data?.length === 0 && <p>No audit entries.</p>}
      {audit.data?.map((entry) => (
        <SongAuditEntry
          key={entry.audit_id}
          entry={entry}
          refresh={() => void audit.refetch()}
        />
      ))}
      <div className="flex gap-2">
        <Button
          variant="outline"
          disabled={!offset}
          onClick={() => setOffset(Math.max(0, offset - 50))}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          disabled={(audit.data?.length ?? 0) < 50}
          onClick={() => setOffset(offset + 50)}
        >
          Next
        </Button>
      </div>
    </section>
  );
}
