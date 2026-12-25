import { useState } from "react";
import type { SetlistSong } from "@shared/weekly-setlist-edit";
import type { SongLeaderChoice } from "./song-leader";
import { useSharedSongMutation } from "./use-shared-song-mutation";

export function useSharedSongLeaderEditor(setlistId: string, song: SetlistSong, onSaved: () => void) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [choice, setChoice] = useState<SongLeaderChoice>({ source: "manual", memberId: null });
  const mutation = useSharedSongMutation(setlistId, onSaved);
  function toggle() {
    setChoice({ source: song.songLeader?.source === "suggested" ? "suggested" : "manual",
      memberId: song.songLeader?.memberId ?? null });
    setError("");
    setOpen(!open);
  }
  async function save() {
    if (!song.slotId) return;
    setBusy(true);
    try {
      await mutation.submit({
        action: "leader", item: song.slotId, source: choice.source,
        leader: choice.source === "manual" ? choice.memberId : null,
        expectedSource: song.songLeader?.source ?? null, expectedLeader: song.songLeader?.memberId ?? null,
        confirmed: false,
      });
      setOpen(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the leader.");
    } finally {
      setBusy(false);
    }
  }
  return { open, busy, error, choice, setChoice, toggle, save, mutation };
}
