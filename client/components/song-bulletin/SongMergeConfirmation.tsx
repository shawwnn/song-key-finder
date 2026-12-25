import { Button } from "@/components/ui/button";
import type { useSongReviewActions } from "@/lib/use-song-review-actions";

export function SongMergeConfirmation({
  actions,
  survivor,
  blocked,
}: {
  actions: ReturnType<typeof useSongReviewActions>;
  survivor?: string;
  blocked: boolean;
}) {
  return (
    <div className="space-y-3 rounded-md border border-warning p-3">
      <p>
        Merge globally into {survivor}? All teams will use the surviving song.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={actions.busy || blocked}
          onClick={() => void actions.merge()}
        >
          Confirm global merge
        </Button>
        <Button
          variant="outline"
          disabled={actions.busy}
          onClick={() => actions.setConfirming(false)}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
