import { useEffect, useState } from "react";
import type { SongHistoryEntry } from "./song-selection";
import { readSongHistory } from "./song-selection-repository";

export function useSongHistory(setlistId: string, songId: string) {
  const [entries, setEntries] = useState<SongHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [more, setMore] = useState(false);
  useEffect(() => {
    let active = true;
    void readSongHistory(setlistId, songId).then(
      (page) => {
        if (!active) return;
        setEntries(page);
        setMore(page.length === 20);
        setLoading(false);
      },
      () => {
        if (active) {
          setError("Song history could not be loaded.");
          setLoading(false);
        }
      },
    );
    return () => {
      active = false;
    };
  }, [setlistId, songId]);
  async function loadMore() {
    if (loading || !more) return;
    setLoading(true);
    setError("");
    try {
      const page = await readSongHistory(setlistId, songId, entries.length);
      setEntries((current) => [...current, ...page]);
      setMore(page.length === 20);
    } catch {
      setError("More history could not be loaded.");
    } finally {
      setLoading(false);
    }
  }
  return { entries, loading, error, more, loadMore };
}
