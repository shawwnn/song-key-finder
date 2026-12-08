import { useRef, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { createIdempotencyKey } from "@/lib/idempotency";
import { savedSongErrorFeedback } from "@/lib/saved-song-error";
import { deleteSavedSongAsAdmin } from "@/lib/admin-saved-songs-repository";
import type { AdminSavedSong } from "@/lib/saved-song";
import { AdminSavedSongEditForm } from "@/components/saved-songs/AdminSavedSongEditForm";

export function AdminSavedSongRow({ song }: { song: AdminSavedSong }) {
  const queryClient = useQueryClient();
  const deleteOperationId = useRef<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function deleteSong() {
    setDeleting(true);
    setFeedback(null);
    try {
      deleteOperationId.current ??= createIdempotencyKey();
      await deleteSavedSongAsAdmin(song.id, deleteOperationId.current);
      await queryClient.invalidateQueries({ queryKey: ["admin-saved-songs"] });
      toast.success(`${song.songTitle} deleted for ${song.ownerName ?? song.ownerEmail ?? "the user"}`);
      deleteOperationId.current = null;
    } catch (error) {
      setFeedback(savedSongErrorFeedback(error));
    } finally {
      setDeleting(false);
    }
  }

  if (editing) {
    return (
      <li className="border-b border-border py-5 last:border-b-0">
        <AdminSavedSongEditForm song={song} onDone={() => setEditing(false)} />
      </li>
    );
  }

  return (
    <li
      className="flex flex-col gap-4 border-b border-border py-5 last:border-b-0
        lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="min-w-0">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-2xl font-semibold text-primary">{song.keyTonic}</span>
          <span className="text-sm font-medium text-primary">{song.mode}</span>
        </div>
        <p className="mt-1 break-words font-medium text-foreground">{song.songTitle}</p>
        {song.artist ? <p className="break-words text-sm text-muted-foreground">{song.artist}</p> : null}
        <div className="mt-3 rounded-lg border border-border/70 bg-background/40 px-3 py-2">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Owner</p>
          <p className="mt-1 text-sm font-medium text-foreground">
            {song.ownerName ?? "Name unavailable"}
          </p>
          <p className="break-all text-sm text-muted-foreground">
            {song.ownerEmail ?? "Email unavailable"}
          </p>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Created {new Date(song.createdAt).toLocaleString()}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => setEditing(true)}>
          <Pencil aria-hidden="true" /> Edit
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button type="button" variant="ghost" size="sm" disabled={deleting}>
              <Trash2 aria-hidden="true" /> Delete
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete another user&apos;s saved song?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently removes “{song.songTitle}” from {song.ownerName ?? song.ownerEmail ?? "this user"}.
                This action is recorded and cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => void deleteSong()}
                disabled={deleting}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {deleting ? "Deleting…" : "Delete song"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      {feedback ? (
        <p role="status" className="text-sm text-destructive lg:col-span-2">
          {feedback}
        </p>
      ) : null}
    </li>
  );
}
