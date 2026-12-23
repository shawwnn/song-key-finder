import { ExternalLink } from "lucide-react";
import { getSongVideoId } from "@/lib/song-identity";
import type { SetlistSong } from "@shared/weekly-setlist-edit";

export function CompactSongSummary({ song, position }: { song: SetlistSong; position: number }) {
  const videoId = song.youtubeUrl ? getSongVideoId(song.youtubeUrl) : null;
  return (
    <div className="min-w-0 space-y-1">
      <h4 className="break-words text-lg font-semibold">{position}. {song.title}</h4>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
        {song.key && <span>Key · {song.key}</span>}
        <span>Leader · <strong className="text-foreground">{song.songLeader?.name ?? "Not assigned"}</strong></span>
        {videoId && (
          <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer"
            className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline">
            YouTube <ExternalLink className="size-3.5" aria-hidden="true" />
            <span className="sr-only"> for {song.title} (opens in new tab)</span>
          </a>
        )}
      </div>
    </div>
  );
}
