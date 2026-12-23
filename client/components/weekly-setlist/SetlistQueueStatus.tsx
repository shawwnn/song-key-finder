import { useEffect, useRef, type ReactNode } from "react";
import { useSetlistAnalysis } from "@/analysis/use-setlist-analysis";
import { QueueStatusIcon } from "@/components/analysis/QueueStatusIcon";
import { Button } from "@/components/ui/button";
import { SetlistLinkEditor } from "./SetlistLinkEditor";

type Props = {
  item?: string;
  url?: string;
  hasKey: boolean;
  estimated?: boolean;
  automatic: boolean;
  onSave: (url: string) => Promise<void>;
  onComplete: () => void;
  renderLink?: (locked: boolean) => ReactNode;
  renderDetails?: (locked: boolean) => ReactNode;
};

export function SetlistQueueStatus(props: Props) {
  const { item, url, hasKey, estimated, automatic, onSave, onComplete } = props;
  const { entry, error, submitting, submit } = useSetlistAnalysis(item, url, automatic);
  const complete = useRef(onComplete);
  complete.current = onComplete;
  useEffect(() => {
    if (entry?.status === "complete" && !hasKey) complete.current();
  }, [entry?.id, entry?.status, hasKey]);
  const active = entry && ["queued", "processing", "waiting_to_retry"].includes(entry.status);
  return <div className="space-y-2">
    {estimated && hasKey && <small className="text-muted-foreground">Estimated key</small>}
    {active && <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
      <QueueStatusIcon status={entry.status} />
      {entry.status === "processing" ? "Processing" :
        entry.status === "queued" ? "Queued" : "Waiting to retry"}
    </p>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {entry?.status === "failed" && <p role="alert" className="text-sm text-destructive">{entry.error.message}</p>}
    {item && url && (!entry || entry.status === "failed") &&
      <Button size="sm" variant="outline" disabled={submitting}
      onClick={() => void submit()}>
      {submitting ? "Adding…" : error || entry?.status === "failed" ? "Try again" : "Analyze"}
    </Button>}
    {props.renderDetails ? props.renderDetails(entry?.status === "processing") : props.renderLink
      ? props.renderLink(entry?.status === "processing")
      : item && entry?.status !== "processing" && <SetlistLinkEditor url={url} onSave={onSave} />}
    {entry?.status === "processing" && <small className="text-muted-foreground">Link locked during analysis.</small>}
  </div>;
}
