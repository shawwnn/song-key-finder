import { useRef, type RefObject } from "react";
import type { SetlistComparison } from "@shared/setlist-comparison";
import type { ReviewTitleChoice } from "@/analysis/apply-setlist-review";
import { useSetlistReview } from "@/analysis/use-setlist-review";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { SetlistReviewChoices } from "./SetlistReviewChoices";

export function SetlistReviewDialog({ item, initial, onClose, onApplied, onTitle, returnFocus }: {
  item: string; initial: SetlistComparison; onClose: () => void; onApplied: () => void;
  onTitle: (choice: ReviewTitleChoice) => void; returnFocus: RefObject<HTMLButtonElement>;
}) {
  const handoff = useRef(false);
  const review = useSetlistReview(item, initial, {
    close: onClose, applied: onApplied, title: (choice) => { handoff.current = true; onTitle(choice); },
  });
  return <Dialog open onOpenChange={(open) => { if (!open && !review.busy) onClose(); }}>
    <DialogContent className="max-h-[85dvh] w-[95vw] overflow-y-auto sm:w-full"
      onCloseAutoFocus={(event) => {
        if (handoff.current) { event.preventDefault(); return; }
        if (returnFocus.current) { event.preventDefault(); returnFocus.current.focus(); }
      }}>
      <DialogHeader>
        <DialogTitle>Review suggestions</DialogTitle>
        <DialogDescription>A title choice opens the song picker. Choices remain drafts until saved.</DialogDescription>
      </DialogHeader>
      <SetlistReviewChoices comparison={review.comparison} useTitle={review.useTitle} keyChoice={review.key}
        onTitle={review.chooseTitle} onKey={review.chooseKey} />
      {review.message && <p role="status" className="text-sm">{review.message}</p>}
      {review.count !== null && <p role="alert" className="text-sm">
        This key has changed {review.count} times this week. Confirm to continue.
      </p>}
      <DialogFooter>
        <Button type="button" variant="outline" disabled={review.busy} onClick={onClose}>Cancel</Button>
        <Button type="button" disabled={review.busy || review.blocked || (!review.useTitle && !review.key)}
          onClick={() => void review.apply(review.count !== null)}>
          {review.busy ? "Checking…" : review.count !== null ? "Confirm key change" : "Apply choices"}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}
