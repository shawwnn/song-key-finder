import { useEffect, useRef } from "react";
import type { SongHistoryEntry } from "@/lib/song-selection";
import { useHistoryNavigation } from "@/lib/song-history-navigation";
import { Button } from "@/components/ui/button";

export function SongHistoryBrowser(props: {
  setlistId: string;
  songId: string;
  title: string;
  onSelect?: (entry: SongHistoryEntry) => void;
}) {
  const navigation = useHistoryNavigation();
  const button = useRef<HTMLButtonElement>(null);
  const opened = useRef(false);
  const request = navigation?.request;
  useEffect(() => {
    if (opened.current && !request) {
      opened.current = false;
      button.current?.focus();
    }
  }, [request]);
  return (
    <Button
      ref={button}
      type="button"
      variant="outline"
      disabled={!navigation}
      onClick={() => {
        opened.current = true;
        navigation?.open(props);
      }}
    >
      View previous versions
    </Button>
  );
}
