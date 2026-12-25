import { useState, type FormEvent } from "react";
import { queueVideoId } from "@shared/analysis-queue-request";
import { normalizeYouTubeReference } from "@/lib/saved-song";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SetlistLinkEditor({ url, onSave }: { url?: string; onSave: (url: string) => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(url ?? "");
  const [error, setError] = useState("");
  async function save(event: FormEvent) {
    event.preventDefault();
    try {
      const normalized = normalizeYouTubeReference(value);
      if (!normalized || !queueVideoId(normalized)) throw new Error("Enter a valid YouTube video link.");
      await onSave(normalized);
      setEditing(false);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the link.");
    }
  }
  if (!editing) return <Button type="button" size="sm" variant="outline" onClick={() => {
    setValue(url ?? ""); setEditing(true);
  }}>{url ? "Edit YouTube link" : "Add YouTube link"}</Button>;
  return <form onSubmit={save} className="space-y-2">
    <Input aria-label="YouTube video link" value={value} onChange={(e) => setValue(e.target.value)} required />
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <Button type="submit" size="sm">Save link</Button>{" "}
    <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
  </form>;
}
