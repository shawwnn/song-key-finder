import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useQueue } from "@/analysis/QueueProvider";
import { parseQueueInput } from "@/analysis/queue-input";
import { QueueRequestError } from "@/analysis/queue-api";
import { Button } from "@/components/ui/button";
import { QueueLinkInput } from "./QueueLinkInput";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function QueueSubmitForm() {
  const queue = useQueue();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [full, setFull] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!queue || busy) return;
    const parsed = parseQueueInput(input);
    if (parsed.error) return setError(parsed.error);
    setError("");
    setBusy(true);
    let sent = 0;
    try {
      for (const url of parsed.urls) { await queue.submit(url); sent++; }
    } catch (cause) {
      if (cause instanceof QueueRequestError && cause.code === "QUEUE_BUSY") setFull(true);
      else setError(cause instanceof Error ? cause.message : "Could not submit your links.");
    } finally {
      setInput(parsed.urls.slice(sent).join("\n"));
      setBusy(false);
      if (sent) toast.success(`${sent} ${sent === 1 ? "song" : "songs"} added to analysis.`);
    }
  }
  return <>
    <form onSubmit={submit} className="space-y-6 rounded-2xl border border-border bg-card p-5 sm:p-8">
      <p className="text-sm text-muted-foreground">Paste a public YouTube link to estimate its musical key.</p>
      <QueueLinkInput value={input} onChange={setInput} disabled={busy} />
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button disabled={busy} size="lg" type="submit">{busy ? "Adding songs…" : "Analyze"}</Button>
    </form>
    <Dialog open={full} onOpenChange={setFull}><DialogContent>
      <DialogHeader><DialogTitle>Try again in a little while</DialogTitle>
        <DialogDescription>
          We’re analyzing other songs right now. Your remaining links are kept here.
        </DialogDescription>
      </DialogHeader>
      <Button onClick={() => setFull(false)}>Got it</Button>
    </DialogContent></Dialog>
  </>;
}
