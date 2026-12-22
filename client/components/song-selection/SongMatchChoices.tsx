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
          <h4 className="text-xl font-bold sm:text-2xl">{match.title}</h4>
          {match.kind === "similar" && (
            <p className="text-sm">Similar spelling</p>
          )}
          <SongHistoryDetails entry={match.preview} title={match.title} />
          <Button
            type="button"
            variant="outline"
            aria-label={`Use this song: ${match.title}${match.preview ? `, recorded ${match.preview.serviceDate}` : ""}`}
            onClick={() => onSelect(match)}
          >
            Use this song
          </Button>
        </li>
      ))}
    </ul>
  );
}
