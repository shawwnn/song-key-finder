import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useQueue } from "@/analysis/QueueProvider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { AlertTriangle } from "lucide-react";
import { QueueActivityTabs } from "./QueueActivityTabs";
import { QueueStatusIcon } from "./QueueStatusIcon";

export function QueueActivityPanel() {
  const queue = useQueue();
  const pending = queue?.entries.filter((e) => ["queued", "processing", "waiting_to_retry"].includes(e.status)) ?? [];
  const count = pending.length;
  const failed = queue?.entries.filter((e) => e.status === "failed").length ?? 0;
  const previous = useRef(new Set<string>());
  useEffect(() => {
    const finished = queue?.entries.some((entry) =>
      previous.current.has(entry.id) && (entry.status === "complete" || entry.status === "failed"));
    if (finished && count === 0 && queue?.enabled) {
      toast("Analysis finished", {
        duration: 8000, action: { label: "View results", onClick: queue.openPanel },
      });
    }
    previous.current = new Set(pending.map((entry) => entry.id));
  }, [count, queue]);
  if (!queue?.enabled) return null;
  const retry = (url: string) => void queue.submit(url).catch((e: Error) => toast.error(e.message));
  return <>
    {(count > 0 || failed > 0) && <Button variant="outline" size="sm" onClick={queue.openPanel}
      aria-label={`Analysis activity, ${count} pending, ${failed} failed`}>
      {count ? <QueueStatusIcon
        status={queue.entries.some((e) => e.status === "processing") ? "processing" : "queued"}
      /> :
        <AlertTriangle className="size-5 text-amber-300" aria-hidden="true" />}
      <span>{count || failed}</span>
    </Button>}
    <Sheet open={queue.panelOpen} onOpenChange={(open) => open ? queue.openPanel() : queue.closePanel()}>
      <SheetContent className={
        "inset-x-0 bottom-0 top-auto h-auto max-h-[80dvh] w-full overflow-y-auto rounded-t-xl " +
        "sm:inset-x-auto sm:inset-y-0 sm:right-0 sm:h-full sm:max-h-full sm:w-96 sm:rounded-none sm:max-w-sm"
      }>
        <SheetHeader className="text-left">
          <SheetTitle>Analysis activity</SheetTitle>
          <SheetDescription>Your recent songs and their progress.</SheetDescription>
        </SheetHeader>
        {queue.error && <p role="alert">Activity could not be refreshed.</p>}
        <QueueActivityTabs entries={queue.entries} onRetry={retry} onClose={queue.closePanel} />
        <Link to="/analyze" className="text-sm text-primary" onClick={queue.closePanel}>Open Analyze</Link>
      </SheetContent>
    </Sheet>
  </>;
}
