import type { ReviewTitleChoice } from "@/analysis/apply-setlist-review";
import { useState } from "react";
import { Plus } from "lucide-react";
import type { SetlistSong, SetlistSection } from "@shared/weekly-setlist-edit";
import { useHistoryNavigation } from "@/lib/song-history-navigation";
import { Button } from "@/components/ui/button";
import { SharedSongPicker } from "./SharedSongPicker";
import { SongActionsMenu } from "./SongActionsMenu";
import { SharedSongRemove } from "./SharedSongRemove";
import { CompactSongSummary } from "./CompactSongSummary";
import { SongHistoryBrowser } from "./SongHistoryBrowser";
import { SongRowLayout } from "./SongRowLayout";

export function SharedSongSlot({
  setlistId, section, position, song, editable, suggestion, onSuggestionClose, onLinkSaved, onSaved,
  onEditingChange, onKey, onLink, onLeader,
}: {
  setlistId: string; section: SetlistSection; position: 1 | 2; song: SetlistSong | null;
  suggestion?: ReviewTitleChoice; onSuggestionClose?: () => void;
  editable: boolean; onLinkSaved?: (url: string) => void; onSaved: () => void;
  onEditingChange?: (editing: boolean) => void;
  onKey?: () => void; onLink?: () => void; onLeader?: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);
  const history = useHistoryNavigation();
  function changeEditing(value: boolean) {
    setEditing(value);
    onEditingChange?.(value);
  }
  if (editable && (editing || suggestion)) return (
    <SharedSongPicker setlistId={setlistId} section={section} position={position} song={song}
      initialQuery={suggestion?.title} expectedSlot={suggestion}
      initialDraft={suggestion ? {
        key: suggestion.key, url: suggestion.url, artist: suggestion.artist ?? "",
      } : undefined}
      onLinkSaved={onLinkSaved} onSaved={onSaved} onClose={() => {
        changeEditing(false);
        onSuggestionClose?.();
      }} />
  );
  if (!song) return editable ? (
    <Button type="button" variant="ghost" size="sm" onClick={() => changeEditing(true)}>
      <Plus className="size-4" aria-hidden="true" /> Add song
    </Button>
  ) : <p className="text-sm text-muted-foreground">Empty slot</p>;
  const openHistory = history ? () => history.open({ setlistId, songId: song.songId, title: song.title }) : undefined;
  return (
    <SongRowLayout title={song.title} url={song.youtubeUrl}
      heading={<h4 className="break-words text-base font-semibold">
        <span className="mr-2 text-xs font-normal text-muted-foreground">{String(position).padStart(2, "0")}</span>{" "}
        {song.title}
      </h4>}
      actions={editable ? (
        <SongActionsMenu title={song.title} onEdit={() => changeEditing(true)}
          onRemove={() => setRemoveOpen(true)} canRemove={Boolean(song.slotId)} onHistory={openHistory}
          onKey={onKey} onLink={onLink} onLeader={song.slotId ? onLeader : undefined} />
      ) : <SongHistoryBrowser setlistId={setlistId} songId={song.songId} title={song.title} compact />}
    >
      <CompactSongSummary song={song} position={position} featured hideTitle />
      {editable && <SharedSongRemove setlistId={setlistId} song={song} onSaved={onSaved}
        requestedOpen={removeOpen} onOpenChange={setRemoveOpen} />}
    </SongRowLayout>
  );
}
