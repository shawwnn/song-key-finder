import type { SongHistoryEntry } from "@/lib/song-selection";
import { SongVideoThumbnail } from "./SongVideoThumbnail";
import { SongLeaderLabel } from "./SongLeaderLabel";

export function SongHistoryDetails({
  entry,
  title,
}: {
  entry: SongHistoryEntry | null;
  title: string;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <SongVideoThumbnail url={entry?.youtubeUrl} title={title} />
      {entry ? (
        <div className="space-y-1 text-sm text-muted-foreground">
          <p>
            Recorded {entry.serviceDate} · {entry.section}
          </p>
          <SongLeaderLabel name={entry.songLeader} emptyLabel="Not recorded" />
          {entry.sectionLeader && <p>Section leader · {entry.sectionLeader}</p>}
          <p>Key · {entry.key || "Not recorded"}</p>
          {entry.artist && <p>Artist · {entry.artist}</p>}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          No team history recorded.
        </p>
      )}
    </div>
  );
}
