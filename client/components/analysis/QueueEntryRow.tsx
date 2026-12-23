import type { QueueEntry } from "@shared/analysis-queue";
import { Button } from "@/components/ui/button";
import { QueueResultCard } from "./QueueResultCard";
import { QueueStatusIcon } from "./QueueStatusIcon";

const labels = {
  queued: "Queued",
  processing: "Processing",
  waiting_to_retry: "Waiting to retry",
  complete: "Key ready",
  failed: "Failed",
} as const;

export function QueueEntryRow({ entry, onRetry }: { entry: QueueEntry; onRetry: (url: string) => void }) {
  return (
    <li className="space-y-3 border-b border-border py-4 last:border-0">
      <a href={entry.url} target="_blank" rel="noreferrer"
        className="block break-all text-sm font-medium text-foreground underline-offset-4 hover:underline">
        {entry.url}
      </a>
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <QueueStatusIcon status={entry.status} />
        {labels[entry.status]}
      </p>
      {entry.status === "complete" && <QueueResultCard entry={entry} />}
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
