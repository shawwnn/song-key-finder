import type { SetlistSong, SetlistSection } from "@shared/weekly-setlist-edit";
import type { SongSelection } from "@/lib/song-selection";
import { useSharedSongMutation } from "@/lib/use-shared-song-mutation";
import type { SelectionFields } from "./SongSelectionFields";
import { SongPicker } from "./SongPicker";
import { SharedSongWarning } from "./SharedSongWarning";

export function SharedSongPicker({
  setlistId, section, position, song, initialQuery, initialDraft, onLinkSaved, onSaved, onClose,
}: {
  setlistId: string; section: SetlistSection; position: 1 | 2; song: SetlistSong | null;
  initialQuery?: string; initialDraft?: Partial<SelectionFields>; onLinkSaved?: (url: string) => void;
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
    if (details.youtubeUrl && details.youtubeUrl !== song?.youtubeUrl) onLinkSaved?.(details.youtubeUrl);
    onClose();
  }
  return (
    <div className="space-y-3">
      <SongPicker setlistId={setlistId} initialQuery={initialQuery} initialDraft={initialDraft}
        section={song ? undefined : section} onSave={save} onCancel={onClose} />
      <SharedSongWarning {...mutation} />
    </div>
  );
}
