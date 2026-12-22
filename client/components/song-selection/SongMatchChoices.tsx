import type { SongMatch } from "@/lib/song-selection";
import { SongHistoryDetails } from "./SongHistoryDetails";
import { Button } from "@/components/ui/button";

export function SongMatchChoices({
  matches,
  onSelect,
}: {
  matches: SongMatch[];
  onSelect: (match: SongMatch) => void;
}) {
  return (
    <ul className="space-y-3" aria-label="Matching songs">
      {matches.map((match) => (
        <li
          key={match.songId}
          className="space-y-2 rounded-lg border border-border p-3"
        >
          <h4 className="text-lg font-semibold">{match.title}</h4>
          {match.kind === "similar" && (
            <p className="text-sm">Similar spelling</p>
          )}
          {match.preview ? (
            <SongHistoryDetails entry={match.preview} />
          ) : (
            <p className="text-sm text-muted-foreground">
              No team history recorded.
            </p>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => onSelect(match)}
          >
            Use this song
          </Button>
        </li>
      ))}
    </ul>
  );
}
