import { Button } from "@/components/ui/button";
import type { useSongReviewActions } from "@/lib/use-song-review-actions";

export function SongDecisionButtons({
  actions,
  blocked,
  pending,
}: {
  actions: ReturnType<typeof useSongReviewActions>;
  blocked: boolean;
  pending: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        disabled={actions.busy || blocked}
        onClick={() => actions.setConfirming(true)}
      >
        Review merge
      </Button>
      <Button
        variant="outline"
        disabled={actions.busy || !pending}
        onClick={() => void actions.dismiss()}
      >
        Not a duplicate
      </Button>
    </div>
  );
}
