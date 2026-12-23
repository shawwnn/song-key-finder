import type { SetlistSong } from "@shared/weekly-setlist-edit";

export function CompactSongSummary({ song, position, featured = false }: {
  song: SetlistSong; position: number; featured?: boolean;
}) {
  const number = String(position).padStart(2, "0");
  return (
    <div className="min-w-0 space-y-1">
      {featured && <span className="text-xs text-muted-foreground">{number}</span>}
      <h4 className="break-words text-lg font-semibold">
        {featured ? song.title : `${number} ${song.title}`}
      </h4>
      <div className={featured ? "space-y-1 text-sm text-muted-foreground" :
        "flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground"}>
        <div>
          Key · <strong className={song.key ? "font-display text-lg text-primary" : "text-foreground"}>
            {song.key || "Not set"}
          </strong>
        </div>
        <div>Leader · <strong className="text-foreground">{song.songLeader?.name ?? "Not assigned"}</strong></div>
      </div>
    </div>
  );
}
