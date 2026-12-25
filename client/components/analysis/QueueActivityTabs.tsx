import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import type { QueueEntry } from "@shared/analysis-queue";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QueueEntryRow } from "./QueueEntryRow";

type Tab = "active" | "results" | "failed";
const order: Tab[] = ["active", "results", "failed"];

export function QueueActivityTabs({ entries, onRetry, onClose }: {
  entries: QueueEntry[]; onRetry: (url: string) => void; onClose: () => void;
}) {
  const groups: Record<Tab, QueueEntry[]> = {
    active: entries.filter((e) => ["queued", "processing", "waiting_to_retry"].includes(e.status)),
    results: entries.filter((e) => e.status === "complete"),
    failed: entries.filter((e) => e.status === "failed"),
  };
  function preferred(): Tab {
    return groups.active.length ? "active" : groups.failed.length ? "failed" : "results";
  }
  const [selected, setSelected] = useState<Tab>(preferred);
  const selectedHasEntries = groups[selected].length > 0;
  const fallback = preferred();
  useEffect(() => {
    if (!selectedHasEntries) setSelected(fallback);
  }, [selectedHasEntries, fallback]);
  if (!entries.length) return <p className="text-sm text-muted-foreground">No recent activity yet.</p>;
  return <Tabs value={selected} onValueChange={(value) => setSelected(value as Tab)}>
    <TabsList aria-label="Analysis status" className="flex h-auto w-full">
      {order.filter((tab) => groups[tab].length).map((tab) => (
        <TabsTrigger key={tab} value={tab} className={tab === "failed" ? "gap-1 text-amber-300" : "gap-1"}>
          {tab === "failed" && <AlertTriangle className="size-4" aria-hidden="true" />}
          {tab === "active" ? "Active" : tab === "results" ? "Results" : "Failed"} ({groups[tab].length})
        </TabsTrigger>
      ))}
    </TabsList>
    {order.filter((tab) => groups[tab].length).map((tab) => (
      <TabsContent key={tab} value={tab}>
        <ul>{groups[tab].map((entry) => <QueueEntryRow key={entry.id} entry={entry}
          onRetry={onRetry} onViewPost={onClose} onTryAnotherLink={onClose} />)}</ul>
      </TabsContent>
    ))}
  </Tabs>;
}
