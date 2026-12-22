import { useState } from "react";
import type { SongHistoryEntry } from "@/lib/song-selection";
import { Button } from "@/components/ui/button";
import { SongVersionHistory } from "./SongVersionHistory";

export function SongHistoryBrowser({
  setlistId,
  songId,
  onSelect,
}: {
  setlistId: string;
  songId: string;
  onSelect: (entry: SongHistoryEntry) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? "Hide history" : "View previous versions"}
      </Button>
      {open && (
        <SongVersionHistory
          setlistId={setlistId}
          songId={songId}
          onSelect={onSelect}
        />
      )}
    </div>
  );
}
