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
import { FeaturedSongVideo } from "./FeaturedSongVideo";
import { getSongVideoId } from "@/lib/song-identity";

export function SharedSongSlot({
  setlistId, section, position, song, editable, suggestion, onSuggestionClose, onLinkSaved, onSaved,
  onEditingChange,
}: {
  setlistId: string; section: SetlistSection; position: 1 | 2; song: SetlistSong | null;
  suggestion?: ReviewTitleChoice; onSuggestionClose?: () => void;
  editable: boolean; onLinkSaved?: (url: string) => void; onSaved: () => void;
  onEditingChange?: (editing: boolean) => void;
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
      initialDraft={suggestion ? { key: suggestion.key, url: suggestion.url, artist: suggestion.artist ?? "" } : undefined}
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
  const videoId = song.youtubeUrl ? getSongVideoId(song.youtubeUrl) : null;
  const openHistory = history ? () => history.open({ setlistId, songId: song.songId, title: song.title }) : undefined;
  const layout = videoId ? "grid items-start gap-3 grid-cols-[minmax(0,1fr)_minmax(0,2fr)]" : "";
  const info = videoId ? "min-w-0 space-y-2" : "flex min-w-0 items-start gap-2";
  return (
    <div className={layout}>
      <div className={info}>
        <div className="min-w-0 flex-1">
          <CompactSongSummary song={song} position={position} featured={Boolean(videoId)} />
        </div>
        {editable ? (
          <SongActionsMenu title={song.title} onEdit={() => changeEditing(true)} labeled={Boolean(videoId)}
            onRemove={() => setRemoveOpen(true)} canRemove={Boolean(song.slotId)} onHistory={openHistory} />
        ) : <SongHistoryBrowser setlistId={setlistId} songId={song.songId} title={song.title} />}
        {editable && (
          <SharedSongRemove setlistId={setlistId} song={song} onSaved={onSaved}
            requestedOpen={removeOpen} onOpenChange={setRemoveOpen} />
        )}
      </div>
      {videoId && <FeaturedSongVideo videoId={videoId} title={song.title} />}
    </div>
  );
}
