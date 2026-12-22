import { useEffect, useRef } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SongVersionHistory } from "@/components/song-selection/SongVersionHistory";
import { useHistoryNavigation } from "@/lib/song-history-navigation";

export default function SongHistoryPage({ selectedSongId }: { selectedSongId?: string } = {}) {
  const navigation = useHistoryNavigation();
  const { songId: routeSongId } = useParams();
  const songId = selectedSongId ?? routeSongId;
  const [params] = useSearchParams();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  const request =
    navigation?.request?.songId === songId ? navigation.request : null;
  const setlistId = request?.setlistId ?? params.get("setlist");
  return (
    <section className="mx-auto max-w-3xl space-y-5 px-4 py-8 sm:px-6">
      <Button type="button" variant="outline" onClick={navigation?.close}>
        ← Back to setlist
      </Button>
      <header>
        <p className="text-sm text-muted-foreground">Song history</p>
        <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold">
          {request?.title ?? "Recorded services"}
        </h1>
      </header>
      {setlistId && songId ? (
        <SongVersionHistory
          setlistId={setlistId}
          songId={songId}
          title={request?.title ?? "song history"}
          onSelect={request?.onSelect ? navigation?.select : undefined}
        />
      ) : (
        <p>Return to the setlist and open the song history again.</p>
      )}
    </section>
  );
}
