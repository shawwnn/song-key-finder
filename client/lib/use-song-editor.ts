import type { SelectionFields } from "@/components/song-selection/SongSelectionFields";
import { useState } from "react";
import type { SongHistoryEntry, SongSelection } from "./song-selection";
import { prepareSongSelection } from "./prepare-song-selection";
import { useSongConfirmation } from "./use-song-confirmation";
import { useSongSave } from "./use-song-save";
import { useSelectionFields } from "./use-selection-fields";
export function useSongEditor(
  setlistId: string,
  initial: SongHistoryEntry | null,
  onSave: (selection: SongSelection) => Promise<void>,
  draft?: Partial<SelectionFields>,
) {
  const fields = useSelectionFields(initial, draft);
  const [validation, setValidation] = useState("");
  const confirmation = useSongConfirmation(setlistId);
  const saving = useSongSave(onSave);
  function change(field: keyof typeof fields.fields, value: string) {
    fields.change(field, value);
    confirmation.cancel();
    setValidation("");
  }
  function selectVersion(entry: SongHistoryEntry) {
    fields.selectVersion(entry);
    confirmation.cancel();
  }
  async function submit(title: string, songId?: string, titleSpellingOverride?: boolean) {
    setValidation("");
    try {
      const selection = prepareSongSelection(title, songId, fields.fields);
      if (!songId && titleSpellingOverride) {
        selection.titleSpellingOverride = titleSpellingOverride;
      }
      if (await confirmation.check(selection)) await saving.save(selection);
    } catch (cause) {
      setValidation(
        cause instanceof Error ? cause.message : "Check song details.",
      );
    }
  }
  async function choose(match?: { songId: string; versionId: string }) {
    const selection = confirmation.choice(match);
    if (selection) await saving.save(selection);
  }
  return {
    fields: fields.fields,
    change,
    selectVersion,
    submit,
    choose,
    confirmation,
    busy: confirmation.busy || saving.busy,
    error: validation || confirmation.error || saving.error,
  };
}
