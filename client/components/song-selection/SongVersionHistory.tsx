import type { SongHistoryEntry } from "@/lib/song-selection";
import { useSongHistory } from "@/lib/use-song-history";
import { Button } from "@/components/ui/button";
import { SongHistoryDetails } from "./SongHistoryDetails";

export function SongVersionHistory({
  setlistId,
  songId,
  title,
  onSelect,
}: {
  setlistId: string;
  songId: string;
  title: string;
  onSelect?: (entry: SongHistoryEntry) => void;
}) {
  const { entries, loading, error, more, loadMore } = useSongHistory(
    setlistId,
    songId,
  );
  return (
    <section aria-label="Previous versions" className="space-y-3">
      <h4 className="font-semibold">Recorded song history</h4>
      {entries.length === 0 && !loading && !error && (
        <p>No team history recorded.</p>
      )}
      <ul className="space-y-2">
        {entries.map((entry) => (
          <li
            key={entry.itemId}
            className="space-y-2 rounded border border-border p-2"
          >
            <SongHistoryDetails entry={entry} title={title} />
            {onSelect && (
              <Button
                type="button"
                variant="outline"
                aria-label={`Use version recorded ${entry.serviceDate}${entry.key ? `, key ${entry.key}` : ""}`}
                onClick={() => onSelect(entry)}
              >
                Use this version
              </Button>
            )}
          </li>
        ))}
      </ul>
      {loading && <p role="status">Loading history…</p>}
      {error && <p role="alert">{error}</p>}
      {more && (
        <Button
          type="button"
          disabled={loading}
          onClick={() => void loadMore()}
        >
          More history
        </Button>
      )}
    </section>
  );
}
