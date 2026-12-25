import { useState } from "react";
import { dismissDuplicate, mergeDuplicate } from "@/lib/song-bulletin-actions";
import type { DuplicatePreview } from "@/lib/song-bulletin";

export function useSongReviewActions(
  preview: DuplicatePreview,
  onDone: () => Promise<void>,
) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [keep, setKeep] = useState(preview.songs[0]?.id ?? "");
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await action();
      await onDone();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The action failed.");
      setConfirming(false);
    } finally {
      setBusy(false);
    }
  };
  return {
    busy,
    error,
    confirming,
    setConfirming,
    keep,
    select: (id: string) => {
      setKeep(id);
      setConfirming(false);
    },
    dismiss: () => run(() => dismissDuplicate(preview.id)),
    merge: () => run(() => mergeDuplicate(preview.id, keep, preview.token)),
  };
}
