import type { SongHistoryEntry } from "@/lib/song-selection";
import { getSongVideoId } from "@/lib/song-identity";

export function SongHistoryDetails({ entry }: { entry: SongHistoryEntry }) {
  const videoId = entry.youtubeUrl ? getSongVideoId(entry.youtubeUrl) : null;
  return (
    <div className="space-y-1 text-sm text-muted-foreground">
      <p>
        Recorded {entry.serviceDate} · {entry.section}
      </p>
      {entry.sectionLeader && <p>Section leader · {entry.sectionLeader}</p>}
      <p>Key · {entry.key || "Not recorded"}</p>
      {entry.artist && <p>Artist · {entry.artist}</p>}
      {videoId && (
        <a
          className="text-primary underline"
          href={`https://www.youtube.com/watch?v=${videoId}`}
          target="_blank"
          rel="noreferrer"
        >
          Open YouTube video
        </a>
      )}
    </div>
  );
}
