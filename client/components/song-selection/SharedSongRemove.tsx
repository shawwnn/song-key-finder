import { useState } from "react";
import type { SetlistSong } from "@shared/weekly-setlist-edit";
import { useSharedSongMutation } from "@/lib/use-shared-song-mutation";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { SharedSongWarning } from "./SharedSongWarning";

export function SharedSongRemove({ setlistId, song, onSaved, requestedOpen, onOpenChange }: {
  setlistId: string; song: SetlistSong; onSaved: () => void;
  requestedOpen?: boolean; onOpenChange?: (open: boolean) => void;
}) {
  const [localOpen, setLocalOpen] = useState(false);
  const open = requestedOpen ?? localOpen;
  const setOpen = onOpenChange ?? setLocalOpen;
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const mutation = useSharedSongMutation(setlistId, onSaved);
  async function remove() {
    if (!song.slotId) return;
    setOpen(false);
    setBusy(true);
    setError("");
    try {
      await mutation.submit({ action: "remove", item: song.slotId, version: song.versionId ?? null, confirmed: false });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not remove the song.");
    } finally {
      setBusy(false);
    }
  }
  return <>
    {!onOpenChange && (
      <Button type="button" variant="ghost" disabled={!song.slotId || busy} onClick={() => setOpen(true)}>
        Remove song
      </Button>
    )}
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove this song?</AlertDialogTitle>
          <AlertDialogDescription>{song.title} will be removed from this setlist.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button onClick={() => void remove()}>Remove</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    <SharedSongWarning {...mutation} />
    {error && <p role="alert">{error}</p>}
  </>;
}
