import { useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SongVersionHistory } from "@/components/song-selection/SongVersionHistory";
import { useHistoryNavigation } from "@/lib/song-history-navigation";

export default function SongHistoryPage() {
  const navigation = useHistoryNavigation();
  const { songId } = useParams();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  const request =
    navigation?.request?.songId === songId ? navigation.request : null;
  return (
    <section className="mx-auto max-w-3xl space-y-5 px-4 py-8 sm:px-6">
      <Button type="button" variant="outline" onClick={navigation?.close}>
        ← Back to setlist
      </Button>
      <header>
        <p className="text-sm text-muted-foreground">Song history</p>
        <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold">
          {request?.title ?? "History unavailable"}
        </h1>
      </header>
      {request && navigation ? (
        <SongVersionHistory
          setlistId={request.setlistId}
          songId={request.songId}
          title={request.title}
          onSelect={navigation.select}
        />
      ) : (
        <p>Return to the setlist and open the song history again.</p>
      )}
    </section>
  );
}
