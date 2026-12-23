import type { SetlistSong } from "@shared/weekly-setlist-edit";

export function CompactSongSummary({ song, position }: { song: SetlistSong; position: number }) {
  return (
    <div className="min-w-0 space-y-1">
      <h4 className="break-words text-lg font-semibold">{position}. {song.title}</h4>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
        {song.key && <span>Key · {song.key}</span>}
        <span>Leader · <strong className="text-foreground">{song.songLeader?.name ?? "Not assigned"}</strong></span>
      </div>
    </div>
  );
}
