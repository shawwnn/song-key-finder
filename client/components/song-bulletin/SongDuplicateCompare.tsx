import type { DuplicatePreview } from "@/lib/song-bulletin";
import { useSongReviewActions } from "@/lib/use-song-review-actions";
import { SongSurvivorPicker } from "./SongSurvivorPicker";
import { SongImpact } from "./SongImpact";
import { SongReviewControls } from "./SongReviewControls";
import { SongConflictCorrections } from "./SongConflictCorrections";
import { SongVideoCorrections } from "./SongVideoCorrections";

export function SongDuplicateCompare({
  preview,
  onDone,
  onCorrection,
}: {
  preview: DuplicatePreview;
  onDone: () => Promise<void>;
  onCorrection?: () => void;
}) {
  const actions = useSongReviewActions(preview, onDone);
  return (
    <section className="space-y-5">
      <h2 className="text-xl font-semibold">Compare songs</h2>
      <SongSurvivorPicker
        preview={preview}
        keep={actions.keep}
        select={actions.select}
        disabled={actions.busy || actions.confirming}
      />
      <SongImpact preview={preview} />
      {onCorrection && (
        <SongConflictCorrections
          ids={preview.conflicts}
          refresh={onCorrection}
        />
      )}
      {onCorrection && (
        <SongVideoCorrections
          entries={preview.invalid_video_entries}
          refresh={onCorrection}
        />
      )}
      <SongReviewControls preview={preview} actions={actions} />
    </section>
  );
}
