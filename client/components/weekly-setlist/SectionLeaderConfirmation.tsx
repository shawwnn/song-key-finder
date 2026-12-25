import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { SetlistSong, SetlistSection } from "@shared/weekly-setlist-edit";

export function SectionLeaderConfirmation({ section, songs, nextName, onCancel, onConfirm, busy }: {
  section: SetlistSection;
  songs: SetlistSong[];
  nextName: string | null;
  onCancel: () => void;
  onConfirm: () => void;
  busy: boolean;
}) {
  return (
    <AlertDialog open={songs.length > 0} onOpenChange={(open) => { if (!open && !busy) onCancel(); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="capitalize">Change {section} leader?</AlertDialogTitle>
          <AlertDialogDescription>
            These songs inherit the section leader. Their Song Leader will change to {nextName ?? "Not assigned"}.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ul className="max-h-48 space-y-2 overflow-y-auto text-sm">
          {songs.map((song) => (
            <li key={song.slotId ?? song.songId}>
              <strong>{song.title}</strong> · {song.songLeader?.name ?? "Not assigned"} → {nextName ?? "Not assigned"}
            </li>
          ))}
        </ul>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
          <Button disabled={busy} onClick={onConfirm}>Confirm change</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
