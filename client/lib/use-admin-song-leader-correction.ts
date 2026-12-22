import { useEffect, useState } from "react";
import {
  correctAdminSongLeader,
  type AdminSongLeaderSlot,
} from "./admin-song-leaders";
import { listWeeklySetlistCorrectionMembers } from "./weekly-setlist-repository";

export function useAdminSongLeaderCorrection(
  slot: AdminSongLeaderSlot,
  onSaved: () => void,
) {
  const [members, setMembers] = useState<{ id: string; name: string }[]>([]);
  const [leader, setLeader] = useState(slot.leader_id ?? "");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let active = true;
    void listWeeklySetlistCorrectionMembers(slot.setlist_id)
      .then((rows) => {
        if (active) {
          setMembers(rows);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (active) setError("Singer roster could not be loaded.");
      });
    return () => {
      active = false;
    };
  }, [slot.setlist_id]);
  const save = async () => {
    setBusy(true);
    setError("");
    try {
      await correctAdminSongLeader(slot, leader || null, note);
      onSaved();
    } catch {
      setError("The correction could not be saved.");
    } finally {
      setBusy(false);
    }
  };
  return {
    members,
    leader,
    setLeader,
    note,
    setNote,
    error,
    busy,
    loaded,
    save,
  };
}
