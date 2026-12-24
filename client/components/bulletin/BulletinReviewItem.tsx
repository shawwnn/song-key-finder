import { useState } from "react";
import type { BulletinEntry } from "@shared/bulletin";
import { Button } from "@/components/ui/button";
import { BulletinEditor } from "./BulletinEditor";

type Changes = Partial<Pick<BulletinEntry, "title" | "description" | "status">>;

export function BulletinReviewItem({ entry, busy, onUpdate }: {
  entry: BulletinEntry;
  busy: boolean;
  onUpdate: (id: string, changes: Changes) => Promise<boolean>;
}) {
  const [editing, setEditing] = useState(false);
  const action = entry.status === "draft" ? "published" : "unpublished";
  return (
    <article className="space-y-3 rounded-xl border border-border bg-card p-4">
      <p className="text-sm text-muted-foreground">{entry.status} · {entry.feature}</p>
      {editing ? (
        <BulletinEditor entry={entry} busy={busy} onCancel={() => setEditing(false)}
          onSave={(title, description) => onUpdate(entry.id, { title, description })} />
      ) : (
        <>
          <h3 className="font-display text-lg font-semibold">{entry.title}</h3>
          <p className="text-sm text-muted-foreground">{entry.description}</p>
          <div className="flex flex-wrap gap-2">
            {entry.status !== "unpublished" && (
              <Button size="sm" variant="outline" disabled={busy} onClick={() => setEditing(true)}>Edit</Button>
            )}
            <Button size="sm" disabled={busy} onClick={() => void onUpdate(entry.id, {
              status: entry.status === "unpublished" ? "published" : action,
            })}>
              {entry.status === "draft" ? "Approve" : entry.status === "published" ? "Unpublish" : "Publish"}
            </Button>
            {entry.status === "draft" && (
              <Button size="sm" variant="outline" disabled={busy}
                onClick={() => void onUpdate(entry.id, { status: "rejected" })}>Reject</Button>
            )}
          </div>
        </>
      )}
    </article>
  );
}
