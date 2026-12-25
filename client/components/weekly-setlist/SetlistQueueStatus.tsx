import { useEffect, useRef, useState, type ReactNode } from "react";
import type { SetlistComparison } from "@shared/setlist-comparison";
import type { ReviewTitleChoice } from "@/analysis/apply-setlist-review";
import { comparisonDifferences } from "@/analysis/setlist-comparison";
import { SetlistQueueBusyDialog } from "./SetlistQueueBusyDialog";
import { SetlistQueueFailure } from "./SetlistQueueFailure";
import { SetlistReviewDialog } from "./SetlistReviewDialog";
import { useSetlistAnalysis } from "@/analysis/use-setlist-analysis";
import { QueueStatusIcon } from "@/components/analysis/QueueStatusIcon";
import { Button } from "@/components/ui/button";

type Props = {
  item?: string;
  url?: string;
  hasKey: boolean;
  estimated?: boolean;
  automatic: boolean;
  disabled: boolean;
  onTitle: (choice: ReviewTitleChoice) => void;
  onComplete: () => void;
  onLinkLockChange?: (locked: boolean) => void;
  renderDetails: (locked: boolean, openRequest: number, analyze: ReactNode) => ReactNode;
};

export function SetlistQueueStatus(props: Props) {
  const { item, url, hasKey, estimated, automatic, onComplete } = props;
  const state = useSetlistAnalysis(item, url, automatic);
  const { entry, comparison, error, submitting, submit, refresh, full, dismissFull } = state;
  const [review, setReview] = useState<SetlistComparison | null>(null);
  const reviewButton = useRef<HTMLButtonElement>(null);
  const [openRequest, setOpenRequest] = useState(0);
  const locked = entry?.status === "processing" || entry?.status === "waiting_to_retry";
  const lockChange = useRef(props.onLinkLockChange);
  lockChange.current = props.onLinkLockChange;
  useEffect(() => { lockChange.current?.(locked); }, [locked]);
  const complete = useRef(onComplete);
  complete.current = onComplete;
  useEffect(() => {
    if (entry?.status === "complete" && !hasKey) complete.current();
  }, [entry?.id, entry?.status, hasKey]);
  const differences = comparison && comparisonDifferences(comparison);
  const active = entry && ["queued", "processing", "waiting_to_retry"].includes(entry.status);
  return <div className="space-y-2">
    {estimated && hasKey && <small className="text-muted-foreground">Estimated key</small>}
    {active && <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
      <QueueStatusIcon status={entry.status} />
      {entry.status === "processing" ? "Processing" :
        entry.status === "queued" ? "Queued" : "Waiting to retry"}
    </p>}
    {full && <SetlistQueueBusyDialog onClose={dismissFull} />}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {entry?.status === "failed" && <SetlistQueueFailure error={entry.error}
      disabled={props.disabled || submitting} onRetry={() => void submit()} onEditLink={() => {
        setOpenRequest((n) => n + 1);
      }} />}
    {error && !entry && <Button size="sm" variant="outline" disabled={submitting || props.disabled}
      onClick={() => void submit()}>{submitting ? "Adding…" : "Try again"}</Button>}
    {item && comparison?.entry.status === "complete" && (differences?.title || differences?.key) &&
      <Button ref={reviewButton} type="button" size="sm" variant="outline" disabled={props.disabled}
        onClick={() => setReview(comparison)}>Review suggestions</Button>}
    {item && review && <SetlistReviewDialog item={item} initial={review} returnFocus={reviewButton}
      onClose={() => setReview(null)} onTitle={props.onTitle}
      onApplied={() => { refresh(); onComplete(); }} />}
    {props.renderDetails(locked, openRequest,
      item && url && !entry && !error ? <Button type="button" size="sm" variant="outline"
        disabled={submitting || props.disabled} onClick={() => void submit()}>
        {submitting ? "Adding…" : "Analyze link"}
      </Button> : null)}
    {(entry?.status === "processing" || entry?.status === "waiting_to_retry") &&
      <small className="text-muted-foreground">Link locked during analysis.</small>}
  </div>;
}
