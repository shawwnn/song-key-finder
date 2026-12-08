import { useState } from "react";
import { z } from "zod";

import { AddSavedSongForm } from "@/components/saved-songs/AddSavedSongForm";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSavedSongAsAdmin } from "@/lib/admin-saved-songs-repository";

const uuidSchema = z.string().uuid();

export function AdminCreateSavedSongForm({ onSaved }: { onSaved?: () => void }) {
  const [targetUserId, setTargetUserId] = useState("");
  const parsed = uuidSchema.safeParse(targetUserId.trim());

  return (
    <section
      className="mt-10 max-w-2xl rounded-2xl border border-border bg-card p-5 sm:p-8"
      aria-labelledby="admin-add-heading"
    >
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">Create on behalf</p>
      <h2 id="admin-add-heading" className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground">
        Add a saved song for a user
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Use the user UUID from the authenticated account. The saved row will remain owned by that user.
      </p>
      <div className="mt-6">
        <Label htmlFor="admin-target-user">Target user UUID</Label>
        <Input
          id="admin-target-user"
          value={targetUserId}
          onChange={(event) => setTargetUserId(event.target.value)}
          placeholder="00000000-0000-4000-8000-000000000000"
          className="mt-2"
          autoComplete="off"
        />
        {!targetUserId.trim() || parsed.success ? (
          <p className="mt-2 text-sm text-muted-foreground">Enter a UUID to enable the form.</p>
        ) : (
          <p className="mt-2 text-sm text-destructive">Enter a valid user UUID.</p>
        )}
      </div>
      {parsed.success ? (
        <AddSavedSongForm
          key={parsed.data}
          userId={parsed.data}
          onSaved={onSaved}
          createSong={createSavedSongAsAdmin}
        />
      ) : null}
    </section>
  );
}
