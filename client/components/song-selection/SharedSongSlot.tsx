import { useState } from "react";
import type { SetlistSong, SetlistSection } from "@shared/weekly-setlist-edit";
import { useHistoryNavigation } from "@/lib/song-history-navigation";
import { Button } from "@/components/ui/button";
import { SharedSongPicker } from "./SharedSongPicker";
import { SongActionsMenu } from "./SongActionsMenu";
import { SharedSongRemove } from "./SharedSongRemove";
import { CompactSongSummary } from "./CompactSongSummary";
import { SongHistoryBrowser } from "./SongHistoryBrowser";

export function SharedSongSlot({ setlistId, section, position, song, editable, onSaved }: {
  setlistId: string; section: SetlistSection; position: 1 | 2; song: SetlistSong | null;
  editable: boolean; onSaved: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);
  const history = useHistoryNavigation();
  if (editable && editing) return (
    <SharedSongPicker setlistId={setlistId} section={section} position={position} song={song}
      onSaved={onSaved} onClose={() => setEditing(false)} />
  );
  if (!song) return editable ? (
    <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>Add song</Button>
  ) : <p className="text-sm text-muted-foreground">Empty slot</p>;
  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1"><CompactSongSummary song={song} position={position} /></div>
      {editable && (
        <SongActionsMenu title={song.title} onEdit={() => setEditing(true)}
          onRemove={() => setRemoveOpen(true)} canRemove={Boolean(song.slotId)}
          onHistory={history ? () => history.open({ setlistId, songId: song.songId, title: song.title }) : undefined} />
      )}
      {!editable && <SongHistoryBrowser setlistId={setlistId} songId={song.songId} title={song.title} />}
      {editable && (
        <SharedSongRemove setlistId={setlistId} song={song} onSaved={onSaved}
          requestedOpen={removeOpen} onOpenChange={setRemoveOpen} />
      )}
    </div>
  );
}
