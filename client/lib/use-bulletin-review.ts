import { useCallback, useEffect, useState } from "react";
import type { BulletinEntry } from "@shared/bulletin";
import { readAdminBulletins, updateBulletin } from "./bulletin-repository";

export function useBulletinReview() {
  const [entries, setEntries] = useState<BulletinEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setEntries(await readAdminBulletins());
    } catch {
      setError("Bulletin drafts could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { void reload(); }, [reload]);

  async function save(id: string, changes: Partial<Pick<BulletinEntry, "title" | "description" | "status">>) {
    setBusy(true);
    setError("");
    try {
      await updateBulletin(id, changes);
      await reload();
      return true;
    } catch {
      setError("The bulletin could not be updated. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { entries, loading, busy, error, save, reload };
}
