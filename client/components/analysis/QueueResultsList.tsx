import { toast } from "sonner";
import { useQueue } from "@/analysis/QueueProvider";
import { QueueEntryRow } from "./QueueEntryRow";

export function QueueResultsList() {
  const queue = useQueue();
  if (!queue) return null;
  const results = queue.entries.filter((entry) => entry.status === "complete" || entry.status === "failed");
  const retry = (url: string) => void queue.submit(url).catch((error: Error) => toast.error(error.message));
  return <section className="space-y-2">
    <h2 className="font-display text-xl font-semibold">Recent results</h2>
    <p className="text-sm text-muted-foreground">Results remain available for 24 hours after completion.</p>
    {queue.error && <p role="alert" className="text-sm text-destructive">Activity could not be refreshed.</p>}
    {results.length ? <ul>
      {results.map((entry) => <QueueEntryRow key={entry.id} entry={entry} onRetry={retry} />)}
    </ul> :
      <p className="text-sm text-muted-foreground">No recent results yet.</p>}
    {queue.entries.length > results.length &&
      <button className="text-sm text-primary" type="button" onClick={queue.openPanel}>View ongoing activity</button>}
  </section>;
}
