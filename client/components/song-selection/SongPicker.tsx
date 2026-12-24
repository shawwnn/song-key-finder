import { useState } from "react";
import type { SongSection } from "@/lib/song-leader";
import type { SongMatch, SongSelection } from "@/lib/song-selection";
import { useSongMatches } from "@/lib/use-song-matches";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { SelectionFields } from "./SongSelectionFields";
import { SongSearchResults } from "./SongSearchResults";
import { SongSelectionEditor } from "./SongSelectionEditor";
import { SongSmartFill } from "./SongSmartFill";

export function SongPicker({
  setlistId,
  initialQuery,
  initialDraft,
  section,
  onSave,
  onCancel,
}: {
  setlistId: string;
  initialQuery?: string;
  initialDraft?: Partial<SelectionFields>;
  section?: SongSection;
  onSave: (selection: SongSelection) => Promise<void>;
  onCancel?: () => void;
}) {
  const [query, setQuery] = useState(initialQuery ?? "");
  const [draft, setDraft] = useState<Partial<SelectionFields> | undefined>(initialDraft);
  const [selection, setSelection] = useState<SongMatch | string | null>(null);
  const { matches, loading, error } = useSongMatches(setlistId, query);
  const exactMatches = matches.filter((match) => match.kind === "exact");
  if (selection)
    return (
      <SongSelectionEditor
        key={typeof selection === "string" ? "new" : selection.songId}
        setlistId={setlistId}
        section={section}
        title={typeof selection === "string" ? selection : selection.title}
        match={typeof selection === "string" ? undefined : selection}
        matches={exactMatches}
        draft={draft}
        onSuggestedTitle={(title, fields) => {
          setDraft(fields);
          setQuery(title);
          setSelection(null);
        }}
        onBack={() => setSelection(null)}
        onCancel={onCancel}
        onSave={(value) =>
          onSave(
            typeof selection === "string" &&
              exactMatches.length === 0
              ? { ...value, createNew: false }
              : value,
          )
        }
      />
    );
  return (
    <div className="space-y-3" data-setlist-draft="Song" data-original="">
      <label className="block space-y-1">
        <span>YouTube link (optional)</span>
        <Input
          value={draft?.url ?? ""}
          maxLength={2048}
          className="min-h-14 text-base"
          onChange={(event) => setDraft({ ...draft, url: event.target.value })}
        />
      </label>
      <SongSmartFill
        url={draft?.url ?? ""}
        title={query}
        artist={draft?.artist ?? ""}
        onApply={(suggested, artist) => {
          setDraft({ ...draft, artist: artist ?? draft?.artist ?? "" });
          if (suggested) setQuery(suggested);
        }}
      />
      <label className="block space-y-1">
        <span>Song title</span>
        <Input
          name="draft"
          autoFocus={Boolean(initialQuery)}
          placeholder="Enter song title"
          value={query}
          maxLength={200}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <SongSearchResults
        query={query}
        matches={exactMatches}
        loading={loading}
        error={error}
        onSelect={(match) => setSelection(match)}
        onCreate={() => setSelection(query.trim())}
      />
      {onCancel && (
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>Cancel</Button>
      )}
    </div>
  );
}
