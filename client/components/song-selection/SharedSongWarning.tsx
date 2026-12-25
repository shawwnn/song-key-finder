import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { SetlistField } from "@shared/weekly-setlist-edit";
import { Button } from "@/components/ui/button";

export function SharedSongWarning({ pending, cancel, confirm }: {
  pending: { count: number; field: SetlistField } | null;
  cancel: () => void; confirm: () => Promise<void>;
}) {
  return (
    <AlertDialog open={Boolean(pending)} onOpenChange={(open) => { if (!open) cancel(); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>This field was already edited</AlertDialogTitle>
          <AlertDialogDescription>
            {pending?.field === "song_leader" ? "Song Leader" : pending?.field} has changed
            {" "}{pending?.count} times this week. Do you want to proceed?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={cancel}>Cancel</AlertDialogCancel>
          <Button onClick={() => void confirm()}>Proceed</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
