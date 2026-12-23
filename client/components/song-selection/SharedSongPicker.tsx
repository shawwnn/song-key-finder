import type { SetlistSong, SetlistSection } from "@shared/weekly-setlist-edit";
import type { SongSelection } from "@/lib/song-selection";
import { useSharedSongMutation } from "@/lib/use-shared-song-mutation";
import { Button } from "@/components/ui/button";
import { SongPicker } from "./SongPicker";
import { SharedSongWarning } from "./SharedSongWarning";

export function SharedSongPicker({ setlistId, section, position, song, onSaved, onClose }: {
  setlistId: string; section: SetlistSection; position: 1 | 2; song: SetlistSong | null;
  onSaved: () => void; onClose: () => void;
}) {
  const mutation = useSharedSongMutation(setlistId, onSaved);
  async function save(selection: SongSelection) {
    const { leader, ...details } = selection;
    await mutation.submit({
      action: "save", section, position, selection: details.versionId
        ? { title: details.title, songId: details.songId, versionId: details.versionId } : details,
      expectedItem: song?.slotId ?? null, expectedVersion: song?.versionId ?? null,
      source: song ? null : leader?.source ?? null,
      leader: song ? null : leader?.memberId ?? null, confirmed: false,
    });
    onClose();
  }
  return (
    <div className="space-y-3">
      <SongPicker setlistId={setlistId} section={song ? undefined : section} onSave={save} />
      <Button type="button" variant="ghost" onClick={onClose}>
        {song ? "Cancel song edit" : "Cancel adding song"}
      </Button>
      <SharedSongWarning {...mutation} />
    </div>
  );
}
