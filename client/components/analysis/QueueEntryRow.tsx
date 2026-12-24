import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, CircleAlert } from "lucide-react";
import type { QueueEntry } from "@shared/analysis-queue";
import { isUnsupportedQueueSource } from "@shared/analysis-queue-errors";
import { Button } from "@/components/ui/button";
import { QueueResultCard } from "./QueueResultCard";
import { QueueStatusIcon } from "./QueueStatusIcon";
import { QueueVideoPreview } from "./QueueVideoPreview";

const labels = {
  queued: "Queued",
  processing: "Processing",
  waiting_to_retry: "Waiting to retry",
  complete: "Key ready",
  failed: "Failed",
} as const;

export function QueueEntryRow({ entry, onRetry, onViewPost, onTryAnotherLink }: {
  entry: QueueEntry; onRetry: (url: string) => void; onViewPost?: () => void; onTryAnotherLink?: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const unsupported = entry.status === "failed" && isUnsupportedQueueSource(entry.error.code);
  return (
    <li className="space-y-3 border-b border-border py-4 last:border-0">
      <QueueVideoPreview title={entry.title} url={entry.url}>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <QueueStatusIcon status={entry.status} />
          {labels[entry.status]}
        </p>
      </QueueVideoPreview>
      {entry.status === "complete" && <QueueResultCard entry={entry} onViewPost={onViewPost} />}
      {entry.status === "waiting_to_retry" && (
        <p className="text-xs text-muted-foreground">Retry after {new Date(entry.retryAt).toLocaleTimeString()}.</p>
      )}
      {entry.status === "failed" && <div className="space-y-2">
        <p className={unsupported ? "flex items-start gap-2 text-sm text-amber-300" :
          "flex items-start gap-2 text-sm text-destructive"}>
          {unsupported ? <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> :
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
          <span>{unsupported ? "Video can’t be analyzed" : "Analysis failed"} · {entry.error.message}</span>
        </p>
        {unsupported ? <Button asChild size="sm" variant="outline">
          <Link to="/analyze" state={{ startNewAnalysis: true }} onClick={onTryAnotherLink}>Try another link</Link>
        </Button> : confirm ? <div className="space-y-2">
          <p className="text-sm">The provider may already have this song. Retrying can create another job.</p>
          <Button size="sm" onClick={() => { setConfirm(false); onRetry(entry.url); }}>Retry anyway</Button>{" "}
          <Button size="sm" variant="outline" onClick={() => setConfirm(false)}>Cancel</Button>
        </div> : <Button size="sm" variant="outline" onClick={() => {
          if (entry.error.code === "SUBMISSION_UNCERTAIN") setConfirm(true);
          else onRetry(entry.url);
        }}>Try again</Button>}
      </div>}
    </li>
  );
}
