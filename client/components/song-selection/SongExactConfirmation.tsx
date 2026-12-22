import type { SongMatch } from "@/lib/song-selection";
import { Button } from "@/components/ui/button";

type ExactMatch = { songId: string; versionId: string };

export function SongExactConfirmation({
  matches,
  songs,
  onReuse,
  onKeep,
  onCancel,
}: {
  matches: ExactMatch[];
  songs: SongMatch[];
  onReuse: (match: ExactMatch) => void;
  onKeep: () => void;
  onCancel: () => void;
}) {
  return (
    <section
      className="space-y-2 rounded-lg border border-border p-3"
      aria-label="Existing version found"
    >
      <p>Same title, key and video found. Use an existing version?</p>
      {matches.map((match) => {
        const song = songs.find((entry) => entry.songId === match.songId);
        return (
          <Button
            key={match.versionId}
            type="button"
            variant="outline"
            onClick={() => onReuse(match)}
          >
            Reuse {song?.title ?? "version"} · {match.songId.slice(0, 8)}
            {matches.filter((entry) => entry.songId === match.songId).length >
              1 && ` · Version ${match.versionId.slice(0, 8)}`}
          </Button>
        );
      })}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={onKeep}>
          Keep entered details
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </section>
  );
}
