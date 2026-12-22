import type { SongHistoryEntry } from "@/lib/song-selection";
import { useHistoryNavigation } from "@/lib/song-history-navigation";
import { Button } from "@/components/ui/button";

export function SongHistoryBrowser(props: {
  setlistId: string;
  songId: string;
  title: string;
  onSelect: (entry: SongHistoryEntry) => void;
}) {
  const navigation = useHistoryNavigation();
  return (
    <Button
      type="button"
      variant="outline"
      disabled={!navigation}
      onClick={() => navigation?.open(props)}
    >
      View previous versions
    </Button>
  );
}
