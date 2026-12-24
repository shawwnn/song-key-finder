import type { QueueEntry } from "@shared/analysis-queue";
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

export function QueueEntryRow({ entry, onRetry, onViewPost }: {
  entry: QueueEntry; onRetry: (url: string) => void; onViewPost?: () => void;
}) {
  return (
    <li className="space-y-3 border-b border-border py-4 last:border-0">
      <QueueVideoPreview title={entry.title} url={entry.url} thumbnailUrl={entry.thumbnailUrl} />
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <QueueStatusIcon status={entry.status} />
        {labels[entry.status]}
      </p>
      {entry.status === "complete" && <QueueResultCard entry={entry} onViewPost={onViewPost} />}
      {entry.status === "waiting_to_retry" && (
        <p className="text-xs text-muted-foreground">Retry after {new Date(entry.retryAt).toLocaleTimeString()}.</p>
      )}
      {entry.status === "failed" && (
        <div className="space-y-2">
          <p className="text-sm text-destructive">{entry.error.message}</p>
          <Button size="sm" variant="outline" onClick={() => onRetry(entry.url)}>Retry</Button>
        </div>
      )}
    </li>
  );
}
