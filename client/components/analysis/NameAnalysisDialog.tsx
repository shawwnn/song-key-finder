import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
export function NameAnalysisDialog({ onPublish, restore, suggestion }: {
  onPublish: (title: string, artist: string | null, confirmed?: boolean) => Promise<void>;
  restore?: boolean;
  suggestion?: { title: string; artist: string | null; sourceTitle: string };
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const fields = new FormData(event.currentTarget);
    try {
      const title = restore ? "Restored" : String(fields.get("title"));
      const artist = String(fields.get("artist") || "") || null;
      await onPublish(title, artist, !!restore); setOpen(false);
    } catch { setError("Could not publish. Try again."); }
  }
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><Button variant="secondary">
      {restore ? "Review deleted post" : suggestion ? "Review song title" : "Name analysis"}</Button></DialogTrigger>
    <DialogContent><DialogTitle>{restore ? "Restore this post?" : "Name this analysis"}</DialogTitle>
      <form onSubmit={submit} className="space-y-3">
        {!restore && <>
          {suggestion && <p className="break-words text-sm">YouTube title · {suggestion.sourceTitle}</p>}
          <Input name="title" aria-label="Song title" defaultValue={suggestion?.title} required maxLength={200} />
          <Input name="artist" aria-label="Artist" defaultValue={suggestion?.artist ?? ""} maxLength={200} />
        </>}
        {error && <p role="alert">{error}</p>}
        <Button type="submit">{restore ? "Restore post" : "Publish"}</Button>
      </form></DialogContent>
  </Dialog>;
}
