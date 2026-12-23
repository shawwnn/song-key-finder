import { useState } from "react";
import type { SongHistoryEntry } from "./song-selection";
import type { SelectionFields } from "@/components/song-selection/SongSelectionFields";

function fieldsFrom(entry: SongHistoryEntry | null): SelectionFields {
  return {
    key: entry?.key ?? "",
    url: entry?.youtubeUrl ?? "",
    artist: entry?.artist ?? "",
  };
}

export function useSelectionFields(initial: SongHistoryEntry | null, draft?: Partial<SelectionFields>) {
  const [fields, setFields] = useState(() => ({ ...fieldsFrom(initial), ...draft }));
  function change(field: keyof SelectionFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
  }
  function selectVersion(entry: SongHistoryEntry) {
    setFields(fieldsFrom(entry));
  }
  return { fields, change, selectVersion };
}
