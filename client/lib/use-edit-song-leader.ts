import { useState } from "react";
import { updateSongLeader } from "./song-leader-repository";
import type { SlotSongLeader, SongLeaderChoice } from "./song-leader";

export function useEditSongLeader(
  setlistId: string,
  itemId: string,
  leader: SlotSongLeader | undefined,
  onSaved: () => void,
) {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<SongLeaderChoice>({
    source: "manual",
    memberId: null,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const toggle = () => {
    setChoice({
      source: leader?.source === "suggested" ? "suggested" : "manual",
      memberId: leader?.memberId ?? null,
    });
    setError("");
    setOpen(!open);
  };
  const save = async () => {
    setBusy(true);
    try {
      await updateSongLeader(setlistId, itemId, choice);
      setOpen(false);
      onSaved();
    } catch {
      setError("Could not save the Song Leader.");
    } finally {
      setBusy(false);
    }
  };
  return { open, choice, setChoice, busy, error, toggle, save };
}
