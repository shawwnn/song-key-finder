import type { DuplicatePreview } from "@/lib/song-bulletin";
import { SongConflictCorrection } from "./SongConflictCorrection";

export function SongVideoCorrections({
  entries,
  refresh,
}: {
  entries: DuplicatePreview["invalid_video_entries"];
  refresh: () => void;
}) {
  if (!entries.length) return null;
  return (
    <section className="space-y-2">
      <h3 className="font-semibold">Invalid video references</h3>
      {entries.map((entry) => (
        <div key={entry.setlist_id + entry.section + entry.position}>
          <p className="text-sm text-muted-foreground">
            {entry.section} slot {entry.position}
          </p>
          <SongConflictCorrection id={entry.setlist_id} refresh={refresh} />
        </div>
      ))}
    </section>
  );
}
