import { useRef, useState } from "react";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";
import type { SongPost } from "@/lib/song-post";
import { deleteSongPost } from "@/lib/song-post-repository";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { EditSongPostDialog } from "./EditSongPostDialog";

export function SongPostActions({ post, userId, onChanged, recordingLinked = false }: {
  post: SongPost; userId: string; onChanged: () => void; recordingLinked?: boolean;
}) {
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const openingDialog = useRef(false);
  function openDialog(value: "edit" | "delete") {
    setDeleteError("");
    openingDialog.current = true;
    setDialog(value);
  }
  function restoreFocus(event: Event) {
    event.preventDefault();
    trigger.current?.focus();
  }
  return <>
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button ref={trigger} type="button" variant="ghost" size="icon"
          className="size-11" aria-label={`Actions for ${post.title}`}>
          <Ellipsis className="size-5" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onCloseAutoFocus={(event) => {
        if (openingDialog.current) {
          event.preventDefault();
          openingDialog.current = false;
        }
      }}>
        <DropdownMenuItem onSelect={() => openDialog("edit")}>
          <Pencil className="mr-2 size-4" /> Edit
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => openDialog("delete")} className="text-destructive">
          <Trash2 className="mr-2 size-4" /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <EditSongPostDialog post={post} userId={userId} onSaved={onChanged} recordingLinked={recordingLinked}
      open={dialog === "edit"} onOpenChange={(open) => { if (!open) setDialog(null); }}
      onCloseAutoFocus={restoreFocus} />
    <AlertDialog open={dialog === "delete"} onOpenChange={(open) => { if (!open) setDialog(null); }}>
      <AlertDialogContent onCloseAutoFocus={restoreFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this post?</AlertDialogTitle>
          <AlertDialogDescription>Setlists using this song stay unchanged.</AlertDialogDescription>
        </AlertDialogHeader>
        {deleteError && <p role="alert" className="text-sm text-destructive">{deleteError}</p>}
        <AlertDialogFooter><AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={deleting} onClick={async (event) => {
            event.preventDefault();
            if (deleting) return;
            setDeleting(true); setDeleteError("");
            try {
              await deleteSongPost(post.id, userId);
              setDialog(null); onChanged();
            } catch {
              setDeleteError("Could not delete this post. Try again.");
            } finally { setDeleting(false); }
          }}>
            {deleting ? "Deleting…" : "Delete post"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>;
}
