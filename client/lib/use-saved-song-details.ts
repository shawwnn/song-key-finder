import { useState } from "react";
import { prepareSongSelection } from "./prepare-song-selection";

export type SavedDetails = { key: string | null; youtubeUrl: string | null };

export function useSavedSongDetails(
  title: string,
  initial: { songKey?: string; url?: string },
  onSave: (details: SavedDetails) => Promise<void>,
) {
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  function toggle() {
    if (!open) {
      setKey(initial.songKey ?? "");
      setUrl(initial.url ?? "");
      setError("");
    }
    setOpen(!open);
  }
  async function save() {
    setBusy(true);
    setError("");
    try {
      const details = prepareSongSelection(title, undefined, {
        key,
        url,
        artist: "",
      });
      await onSave({
        key: details.key ?? null,
        youtubeUrl: details.youtubeUrl ?? null,
      });
      setOpen(false);
    } catch {
      setError(
        "Could not save the song details. Check the link and try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return { open, key, url, busy, error, toggle, setKey, setUrl, save };
}
