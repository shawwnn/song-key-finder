import { useState } from "react";
import type { SetlistSong, SetlistSection } from "@shared/weekly-setlist-edit";
import { Button } from "@/components/ui/button";
import { SharedSongPicker } from "./SharedSongPicker";
import { SharedSongLeaderEditor } from "./SharedSongLeaderEditor";
import { SharedSongHistory } from "./SharedSongHistory";
import { SharedSongRemove } from "./SharedSongRemove";
import { SongLeaderLabel } from "./SongLeaderLabel";
import { SongVideoThumbnail } from "./SongVideoThumbnail";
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
      <h4 className="break-words text-xl font-bold sm:text-2xl">{song.title}</h4>
      <SongLeaderLabel name={song.songLeader?.name} />
      <SongVideoThumbnail url={song.youtubeUrl} title={song.title} />
      {!editable && <SongHistoryBrowser setlistId={setlistId} songId={song.songId} title={song.title} />}
      {editable && <>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => setEditing(true)}>Edit song</Button>
          <SharedSongRemove setlistId={setlistId} song={song} onSaved={onSaved} />
          <SharedSongHistory setlistId={setlistId} section={section} position={position} song={song}
            onSaved={onSaved} />
        </div>
        {song.slotId && (
          <SharedSongLeaderEditor setlistId={setlistId} section={section} song={song} onSaved={onSaved} />
        )}
      </>}
    </div>
  );
}
