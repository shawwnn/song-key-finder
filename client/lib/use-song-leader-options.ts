import { useEffect, useState } from "react";
import { readSongLeaderOptions } from "./song-leader-repository";
import type { SongLeaderOption } from "./song-leader";

export function useSongLeaderOptions(setlistId: string) {
  const [options, setOptions] = useState<SongLeaderOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    void readSongLeaderOptions(setlistId)
      .then((rows) => {
        if (active) setOptions(rows);
      })
      .catch(() => {
        if (active) setError("Singer roster could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [setlistId]);
  return { options, loading, error };
}
