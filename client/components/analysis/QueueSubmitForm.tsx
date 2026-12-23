import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useQueue } from "@/analysis/QueueProvider";
import { parseQueueInput } from "@/analysis/queue-input";
import { QueueRequestError } from "@/analysis/queue-api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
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
    <form onSubmit={submit} className="space-y-3">
      <label htmlFor="queue-links" className="text-sm font-medium">YouTube video links, one per line</label>
      <Textarea id="queue-links" value={input} onChange={(e) => setInput(e.target.value)} disabled={busy} rows={5} />
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button disabled={busy} type="submit">{busy ? "Adding songs…" : "Analyze songs"}</Button>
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
