import { SongDecisionButtons } from "./SongDecisionButtons";
import type { DuplicatePreview } from "@/lib/song-bulletin";
import type { useSongReviewActions } from "@/lib/use-song-review-actions";
import { SongMergeConfirmation } from "./SongMergeConfirmation";

export function SongReviewControls({
  preview,
  actions,
}: {
  preview: DuplicatePreview;
  actions: ReturnType<typeof useSongReviewActions>;
}) {
  const source = preview.songs.find((song) => song.id !== actions.keep);
  const invalid = !!source && preview.invalid_video_songs.includes(source.id);
  const blocked =
    !source ||
    !!preview.conflicts.length ||
    invalid ||
    preview.status !== "pending";
  const survivor = preview.songs.find(
    (song) => song.id === actions.keep,
  )?.title;
  return (
    <div className="space-y-3">
      {invalid && (
        <p role="alert">
          Correct invalid video links on the source song before merging.
        </p>
      )}
      {actions.error && (
        <p role="alert" className="text-destructive">
          {actions.error}
        </p>
      )}
      {actions.confirming ? (
        <SongMergeConfirmation
          actions={actions}
          survivor={survivor}
          blocked={blocked}
        />
      ) : (
        <SongDecisionButtons
          actions={actions}
          blocked={blocked}
          pending={preview.status === "pending"}
        />
      )}
    </div>
  );
}
