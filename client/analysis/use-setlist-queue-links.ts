import { useState } from "react";
import { updateWeeklySetlistItem } from "@/lib/weekly-setlist-repository";

type Section = "praise" | "worship";

export function useSetlistQueueLinks(setlistId: string | undefined) {
  const [items, setItems] = useState<Record<string, string>>({});
  const [requested, setRequested] = useState<Record<string, string>>({});

  async function save(section: Section, position: 1 | 2, url: string) {
    if (!setlistId) throw new Error("Save the setlist song first.");
    const item = await updateWeeklySetlistItem(setlistId, section, position, { youtubeUrl: url });
    if (!item) throw new Error("The setlist song could not be found.");
    const slot = `${section}-${position - 1}`;
    setItems((old) => ({ ...old, [slot]: item }));
    setRequested((old) => ({ ...old, [slot]: url }));
  }

  return { items, requested, save };
}
