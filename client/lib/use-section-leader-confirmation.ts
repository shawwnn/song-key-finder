import { useEffect, useRef, useState } from "react";
import type { SetlistSectionView, SetlistSong } from "@shared/weekly-setlist-edit";
import { affectedSongLeaders } from "./affected-song-leaders";

export function useSectionLeaderConfirmation(
  section: SetlistSectionView,
  save: (id: string | null) => Promise<boolean>,
) {
  const [pending, setPending] = useState<{ id: string | null; songs: SetlistSong[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const resolve = useRef<((value: boolean) => void) | null>(null);

  useEffect(() => () => { resolve.current?.(false); }, []);

  function request(id: string | null) {
    const songs = affectedSongLeaders(section, id);
    if (!songs.length) return save(id);
    return new Promise<boolean>((done) => {
      resolve.current = done;
      setPending({ id, songs });
    });
  }

  function finish(result: boolean) {
    resolve.current?.(result);
    resolve.current = null;
    setPending(null);
  }

  function cancel() {
    if (!busy) finish(false);
  }

  async function confirm() {
    if (!pending || busy) return;
    setBusy(true);
    try {
      finish(await save(pending.id));
    } finally {
      setBusy(false);
    }
  }

  return { pending, busy, request, cancel, confirm };
}
