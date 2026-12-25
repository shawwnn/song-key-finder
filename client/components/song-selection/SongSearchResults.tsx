import type { SongMatch } from "@/lib/song-selection";
import { Button } from "@/components/ui/button";
import { SongMatchChoices } from "./SongMatchChoices";

export function SongSearchResults({
  query,
  matches,
  loading,
  error,
  onSelect,
  onCreate,
}: {
  query: string;
  matches: SongMatch[];
  loading: boolean;
  error: string;
  onSelect: (match: SongMatch) => void;
  onCreate: () => void;
}) {
  return (
    <>
      {loading && <p role="status">Searching songs…</p>}
      {error && <p role="alert">{error}</p>}
      <SongMatchChoices matches={matches} onSelect={onSelect} />
      {query.trim() && !loading && !error && (
        <Button type="button" variant="outline" onClick={onCreate}>
          Create a new song
        </Button>
      )}
    </>
  );
}
