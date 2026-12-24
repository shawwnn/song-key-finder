import { useState, type FormEvent } from "react";
import type { BulletinEntry } from "@shared/bulletin";
import { Button } from "@/components/ui/button";

export function BulletinEditor({ entry, busy, onSave, onCancel }: {
  entry: BulletinEntry;
  busy: boolean;
  onSave: (title: string, description: string) => Promise<boolean>;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(entry.title);
  const [description, setDescription] = useState(entry.description);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (title.trim() && description.trim() && await onSave(title.trim(), description.trim())) onCancel();
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm">Title
        <input className="mt-1 w-full rounded-md border bg-background p-2" value={title}
          onChange={(event) => setTitle(event.target.value)} maxLength={100} required />
      </label>
      <label className="block text-sm">Description
        <textarea className="mt-1 w-full rounded-md border bg-background p-2" value={description}
          onChange={(event) => setDescription(event.target.value)} maxLength={280} required rows={3} />
      </label>
      <div className="flex gap-2">
        <Button type="submit" disabled={busy}>Save changes</Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={busy}>Cancel</Button>
      </div>
    </form>
  );
}
