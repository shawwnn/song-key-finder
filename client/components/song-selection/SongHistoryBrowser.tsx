import { useEffect, useRef } from "react";
import type { SongHistoryEntry } from "@/lib/song-selection";
import { useHistoryNavigation } from "@/lib/song-history-navigation";
import { History } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SongHistoryBrowser(props: {
  setlistId: string;
  songId: string;
  title: string;
  onSelect?: (entry: SongHistoryEntry) => void;
  compact?: boolean;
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
      variant={props.compact ? "ghost" : "outline"}
      size={props.compact ? "icon" : "default"}
      className={props.compact ? "size-11" : undefined}
      aria-label={props.compact ? `View history for ${props.title}` : undefined}
      disabled={!navigation}
      onClick={() => {
        opened.current = true;
        navigation?.open(props);
      }}
    >
      {props.compact ? <History className="size-5" aria-hidden="true" /> : "View previous versions"}
    </Button>
  );
}
