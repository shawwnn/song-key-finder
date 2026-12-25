import { useCallback, useEffect, useState } from "react";
import type { QueueEntry } from "@shared/analysis-queue";
import { readQueueActivity } from "./queue-api";

type Activity = { scope: string; entries: QueueEntry[]; occupied: number; error: boolean };

export function useQueueActivity(enabled: boolean, userId: string | null | undefined, guest?: string) {
  const [activity, setActivity] = useState<Activity | null>(null);
  const [revision, setRevision] = useState(0);
  const scope = userId ? `user:${userId}` : userId === null && guest ? `guest:${guest}` : null;
  const refresh = useCallback(() => setRevision((value) => value + 1), []);

  useEffect(() => {
    if (!enabled || !scope) return;
    let live = true;
    let timer: ReturnType<typeof setTimeout>;
    async function update() {
      try {
        const data = await readQueueActivity(userId ? undefined : guest);
        if (live) setActivity({ scope, entries: data.entries, occupied: data.occupied, error: false });
      } catch {
        if (live) setActivity((old) => ({
          scope, entries: old?.scope === scope ? old.entries : [],
          occupied: old?.scope === scope ? old.occupied : 0, error: true,
        }));
      } finally {
        if (live) timer = setTimeout(update, 15_000);
      }
    }
    void update();
    return () => { live = false; clearTimeout(timer); };
  }, [enabled, scope, userId, guest, revision]);

  const current = activity?.scope === scope ? activity : null;
  return {
    entries: enabled ? current?.entries ?? [] : [],
    occupied: enabled ? current?.occupied ?? 0 : 0,
    error: enabled && Boolean(current?.error),
    refresh,
  };
}
