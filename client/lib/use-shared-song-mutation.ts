import { useState } from "react";
import type { SongToolWrite } from "@shared/song-tools";
import type { SetlistField } from "@shared/weekly-setlist-edit";
import { writeSharedSongTool } from "./shared-song-tool";

type Pending = {
  input: SongToolWrite; count: number; field: SetlistField;
  resolve: () => void; reject: (error: Error) => void;
};

export function useSharedSongMutation(setlistId: string, onSaved: () => void) {
  const [pending, setPending] = useState<Pending | null>(null);
  async function submit(input: SongToolWrite): Promise<void> {
    const result = await writeSharedSongTool(setlistId, input);
    if (result.status === "conflict") throw new Error("The service changed. Refresh and try again.");
    if (result.status === "confirmation_required") {
      return new Promise((resolve, reject) => setPending({
        input, count: result.count, field: result.field, resolve, reject,
      }));
    }
    onSaved();
  }
  function cancel() {
    pending?.reject(new Error("Edit cancelled."));
    setPending(null);
  }
  async function confirm() {
    if (!pending) return;
    setPending(null);
    try {
      await submit({ ...pending.input, confirmed: true });
      pending.resolve();
    } catch (error) {
      pending.reject(error instanceof Error ? error : new Error("Could not save."));
    }
  }
  return { pending, submit, cancel, confirm };
}
