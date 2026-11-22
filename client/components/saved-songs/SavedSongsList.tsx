import { ExternalLink, RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import type { SavedSong } from "@/lib/saved-song";
import { listSavedSongs } from "@/lib/saved-songs-repository";

function SongRow({ song }: { song: SavedSong }) {
  return (
    <li className="flex flex-col gap-3 border-b border-border py-5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-medium text-foreground">{song.songTitle}</p>
        <p className="mt-1 text-sm text-muted-foreground">{song.keyTonic} {song.mode}</p>
      </div>
      {song.sourceUrl ? (
        <a
          href={song.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-1 rounded-sm text-sm font-medium text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          YouTube link <ExternalLink className="size-3" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      ) : null}
    </li>
  );
}

export function SavedSongsList({ userId }: { userId: string }) {
  const query = useQuery({
    queryKey: ["saved-songs", userId],
    queryFn: listSavedSongs,
    retry: false,
  });

  if (query.isPending) {
    return <p className="mt-10 text-sm text-muted-foreground">Loading your saved songs…</p>;
  }

  if (query.isError) {
    return (
      <div className="mt-10 rounded-2xl border border-destructive/40 bg-card p-5 sm:p-6">
        <p className="font-medium text-foreground">We could not load your saved songs.</p>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Your existing songs are unchanged. Try again when you are ready.</p>
        <Button variant="secondary" size="sm" className="mt-4" onClick={() => void query.refetch()}>
          <RefreshCw aria-hidden="true" /> Retry
        </Button>
      </div>
    );
  }

  if (!query.data.length) {
    return (
      <div className="mt-10 rounded-2xl border border-border bg-card p-5 sm:p-8">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">No saved songs yet</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Add a song manually to start your personal key library.</p>
      </div>
    );
  }

  return (
    <section className="mt-10 max-w-2xl" aria-labelledby="saved-songs-heading">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">Your songs</p>
        <h2 id="saved-songs-heading" className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground">Saved keys</h2>
      </div>
      <ul className="mt-4 rounded-2xl border border-border bg-card px-5 sm:px-8">
        {query.data.map((song) => <SongRow key={song.id} song={song} />)}
      </ul>
    </section>
  );
}
