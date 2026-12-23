import { useRef } from "react";
import type { SetlistSong, SetlistSection } from "@shared/weekly-setlist-edit";
import type { SongSelection } from "@/lib/song-selection";
import { useSharedSongMutation } from "@/lib/use-shared-song-mutation";
import type { SelectionFields } from "./SongSelectionFields";
import { SongPicker } from "./SongPicker";
import { SharedSongWarning } from "./SharedSongWarning";

export function SharedSongPicker({
  setlistId, section, position, song, initialQuery, initialDraft, expectedSlot, onLinkSaved, onSaved, onClose,
}: {
  setlistId: string; section: SetlistSection; position: 1 | 2; song: SetlistSong | null;
  initialQuery?: string; initialDraft?: Partial<SelectionFields>; onLinkSaved?: (url: string) => void;
  expectedSlot?: { itemId: string; versionId: string | null };
  onSaved: () => void; onClose: () => void;
}) {
  const original = useRef(song).current;
  const editing = Boolean(expectedSlot || original);
  const mutation = useSharedSongMutation(setlistId, onSaved);
  async function save(selection: SongSelection) {
    const { leader, ...details } = selection;
    await mutation.submit({
      action: "save", section, position, selection: details.versionId
        ? { title: details.title, songId: details.songId, versionId: details.versionId } : details,
      expectedItem: expectedSlot?.itemId ?? original?.slotId ?? null,
      expectedVersion: expectedSlot ? expectedSlot.versionId : original?.versionId ?? null,
      source: editing ? null : leader?.source ?? null,
      leader: editing ? null : leader?.memberId ?? null, confirmed: false,
    });
    if (details.youtubeUrl && details.youtubeUrl !== song?.youtubeUrl) onLinkSaved?.(details.youtubeUrl);
    onClose();
  }
  return (
    <div className="space-y-3">
      <SongPicker setlistId={setlistId} initialQuery={initialQuery} initialDraft={initialDraft}
        section={editing ? undefined : section} onSave={save} onCancel={onClose} />
      <SharedSongWarning {...mutation} />
    </div>
  );
}
