import { useState } from "react";
import type { SetlistSong, SetlistSection } from "@shared/weekly-setlist-edit";
import type { SongHistoryEntry } from "@/lib/song-selection";
import { useSharedSongMutation } from "@/lib/use-shared-song-mutation";
import { SongHistoryBrowser } from "./SongHistoryBrowser";
import { SharedSongWarning } from "./SharedSongWarning";

export function SharedSongHistory({ setlistId, section, position, song, onSaved }: {
  setlistId: string; section: SetlistSection; position: 1 | 2; song: SetlistSong; onSaved: () => void;
}) {
  const [error, setError] = useState("");
  const mutation = useSharedSongMutation(setlistId, onSaved);
  async function reuse(entry: SongHistoryEntry) {
    if (!entry.versionId) return;
    try {
      await mutation.submit({
        action: "save", section, position, selection: { title: song.title, songId: song.songId,
          versionId: entry.versionId }, expectedItem: song.slotId ?? null,
        expectedVersion: song.versionId ?? null, source: null, leader: null, confirmed: false,
      });
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not reuse this version.");
    }
  }
  return <>
    <SongHistoryBrowser setlistId={setlistId} songId={song.songId} title={song.title}
      onSelect={(entry) => void reuse(entry)} />
    {error && <p role="alert">{error}</p>}
    <SharedSongWarning {...mutation} />
  </>;
}
