import { useState, type FormEvent } from "react";
import type { SongPost } from "@/lib/song-post";
import { updateSongPost } from "@/lib/song-post-repository";
import { KEY_MODES, KEY_TONICS } from "@/lib/saved-song";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function EditSongPostDialog({ post, userId, onSaved, recordingLinked = false, open: controlledOpen, onOpenChange, onCloseAutoFocus }: {
  post: SongPost; userId: string; onSaved: () => void;
  recordingLinked?: boolean; open?: boolean; onOpenChange?: (open: boolean) => void; onCloseAutoFocus?: (event: Event) => void;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  function setOpen(value: boolean) {
    if (controlledOpen === undefined) setInternalOpen(value);
    onOpenChange?.(value);
  }
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    try {
      await updateSongPost(post.id, userId, {
        songTitle: fields.get("title"), artist: fields.get("artist"),
        keyTonic: fields.get("key"), mode: fields.get("mode"), sourceUrl: fields.get("url"),
      });
      onSaved(); setOpen(false);
    } catch (error) { setError(error instanceof Error ? error.message : "Could not save changes."); }
  }
  return <Dialog open={open} onOpenChange={setOpen}>
    {controlledOpen === undefined && <DialogTrigger asChild><Button size="sm" variant="outline">Edit</Button></DialogTrigger>}
    <DialogContent onCloseAutoFocus={onCloseAutoFocus}><DialogTitle>Edit song post</DialogTitle><form onSubmit={submit} className="space-y-3">
      <Input name="title" aria-label="Song title" defaultValue={post.title} required />
      <Input name="artist" aria-label="Artist" defaultValue={post.artist ?? ""} />
      {recordingLinked ? <>
        <p className="text-sm text-muted-foreground">
          This recording has a shared key. Use Suggest a key to propose a correction.
        </p>
        <input type="hidden" name="key" value={post.keyTonic} />
        <input type="hidden" name="mode" value={post.mode} />
      </> : <>
        <select name="key" aria-label="Key" defaultValue={post.keyTonic}>{KEY_TONICS.map((key) => <option key={key}>{key}</option>)}</select>
        <select name="mode" aria-label="Mode" defaultValue={post.mode}>{KEY_MODES.map((mode) => <option key={mode}>{mode}</option>)}</select>
      </>}
      <Input name="url" aria-label="YouTube link" defaultValue={post.sourceUrl ?? ""} />
      {error && <p role="alert">{error}</p>}<Button type="submit">Save changes</Button>
    </form></DialogContent>
  </Dialog>;
}
