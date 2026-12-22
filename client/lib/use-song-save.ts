import { useState } from "react";
import type { SongSelection } from "./song-selection";

export function useSongSave(
  onSave: (selection: SongSelection) => Promise<void>,
) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(selection: SongSelection) {
    setBusy(true);
    setError("");
    try {
      await onSave(selection);
      return true;
    } catch {
      setError("Could not save the song. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, setBusy, setError, save };
}
