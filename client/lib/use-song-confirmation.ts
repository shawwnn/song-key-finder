import { useState } from "react";
import type { SongSelection } from "./song-selection";
import { matchSongVersion } from "./song-version-match";

type Match = { songId: string; versionId: string };

export function useSongConfirmation(setlistId: string) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [pending, setPending] = useState<SongSelection | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function check(selection: SongSelection) {
    setBusy(true);
    setError("");
    setMatches([]);
    try {
      const found = await matchSongVersion(
        setlistId,
        selection.title,
        selection.key ?? "",
        selection.youtubeUrl ?? "",
      );
      if (!found.length) return true;
      setPending(selection);
      setMatches(found);
    } catch {
      setError("Could not check for an existing version.");
    } finally {
      setBusy(false);
    }
    return false;
  }
  function choice(match?: Match): SongSelection | null {
    if (!pending || !match) return pending;
    return {
      title: pending.title,
      key: pending.key,
      youtubeUrl: pending.youtubeUrl,
      ...match,
    };
  }
  function cancel() {
    setMatches([]);
    setPending(null);
  }
  return { matches, busy, error, check, choice, cancel };
}
