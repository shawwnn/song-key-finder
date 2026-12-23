import { useState } from "react";
import type { SetlistSong, SetlistSection } from "@shared/weekly-setlist-edit";
import { Button } from "@/components/ui/button";
import { SharedSongPicker } from "./SharedSongPicker";
import { SharedSongHistory } from "./SharedSongHistory";
import { SharedSongRemove } from "./SharedSongRemove";
import { CompactSongSummary } from "./CompactSongSummary";
import { SongHistoryBrowser } from "./SongHistoryBrowser";

export function SharedSongSlot({ setlistId, section, position, song, editable, onSaved }: {
  setlistId: string; section: SetlistSection; position: 1 | 2; song: SetlistSong | null;
  editable: boolean; onSaved: () => void;
}) {
  const [editing, setEditing] = useState(false);
  if (editable && (!song || editing)) return (
    <SharedSongPicker setlistId={setlistId} section={section} position={position} song={song}
      onSaved={onSaved} onClose={() => setEditing(false)} />
  );
  if (!song) return <p className="text-sm text-muted-foreground">Empty slot</p>;
  return (
    <div className="space-y-3">
      <CompactSongSummary song={song} position={position} />
      {!editable && <SongHistoryBrowser setlistId={setlistId} songId={song.songId} title={song.title} />}
      {editable && <>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => setEditing(true)}>Edit song</Button>
          <SharedSongRemove setlistId={setlistId} song={song} onSaved={onSaved} />
          <SharedSongHistory setlistId={setlistId} section={section} position={position} song={song}
            onSaved={onSaved} />
        </div>
      </>}
    </div>
  );
}
