import type { DuplicatePreview } from "@/lib/song-bulletin";
import { useSongReviewActions } from "@/lib/use-song-review-actions";
import { SongSurvivorPicker } from "./SongSurvivorPicker";
import { SongImpact } from "./SongImpact";
import { SongReviewControls } from "./SongReviewControls";

export function SongDuplicateCompare({
  preview,
  onDone,
}: {
  preview: DuplicatePreview;
  onDone: () => Promise<void>;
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
      <SongReviewControls preview={preview} actions={actions} />
    </section>
  );
}
