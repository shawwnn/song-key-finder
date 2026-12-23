import { useCallback, useEffect, useState } from "react";
import type { SetlistComparison } from "@shared/setlist-comparison";
import type { QueueEntry } from "@shared/analysis-queue";
import { QueueRequestError, queueApi } from "./queue-api";

export function useSetlistAnalysis(item: string | undefined, url: string | undefined, automatic: boolean) {
  const [entry, setEntry] = useState<QueueEntry | null>(null);
  const [comparison, setComparison] = useState<SetlistComparison | null>(null);
  const [full, setFull] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const submit = useCallback(async () => {
    if (!item || !url) return;
    setSubmitting(true);
    setFull(false);
    setError("");
    try {
      await queueApi.submitSetlist(item, url);
      setRevision((n) => n + 1);
    } catch (cause) {
      if (cause instanceof QueueRequestError && cause.code === "QUEUE_BUSY") setFull(true);
      else setError(cause instanceof Error ? cause.message : "Analysis is unavailable.");
    } finally {
      setSubmitting(false);
    }
  }, [item, url]);

  useEffect(() => { if (automatic) void submit(); }, [automatic, submit]);

  useEffect(() => {
    setEntry(null);
    setComparison(null);
    if (!item) return;
    let live = true;
    async function read() {
      try {
        const data = await queueApi.setlist(item!);
        if (live) {
          setEntry(data.entry);
          setComparison(data.comparison);
        }
      } catch {
        if (live) {
          setEntry(null);
          setComparison(null);
        }
      }
    }
    void read();
    const timer = setInterval(read, 15_000);
    return () => { live = false; clearInterval(timer); };
  }, [item, url, revision]);

  return {
    entry, comparison, error, submitting, submit, full, dismissFull: () => setFull(false),
    refresh: () => setRevision((n) => n + 1),
  };
}
