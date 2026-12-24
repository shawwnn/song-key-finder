import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { queueVideoThumbnailUrl } from "@shared/analysis-queue-request";
import { useQueue } from "@/analysis/QueueProvider";
import { parseQueueInput } from "@/analysis/queue-input";
import { QueueRequestError } from "@/analysis/queue-api";
import { fetchYouTubeQueueMetadata, type YouTubeQueueMetadata } from "@/lib/youtube-title";
import { Button } from "@/components/ui/button";
import { QueueLinkInput } from "./QueueLinkInput";
import { QueueVideoPreview } from "./QueueVideoPreview";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type PreviewItem = { url: string; metadata: YouTubeQueueMetadata | null };

export function QueueSubmitForm() {
  const queue = useQueue();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [previews, setPreviews] = useState<PreviewItem[] | null>(null);
  const [full, setFull] = useState(false);

  async function prepare(urls: string[]) {
    const prepared: PreviewItem[] = [];
    for (let index = 0; index < urls.length; index += 3) {
      const batch = await Promise.all(urls.slice(index, index + 3).map(async (url) => {
        try {
          return { url, metadata: await fetchYouTubeQueueMetadata(url) };
        } catch {
          return { url, metadata: null };
        }
      }));
      prepared.push(...batch);
    }
    return prepared;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!queue || busy || previewing) return;
    setError("");

    if (!previews) {
      const parsed = parseQueueInput(input);
      if (parsed.error) return setError(parsed.error);
      setPreviewing(true);
      try {
        setPreviews(await prepare(parsed.urls));
      } catch {
        setError("Could not prepare these video previews. Try again.");
      } finally {
        setPreviewing(false);
      }
      return;
    }

    setBusy(true);
    let sent = 0;
    try {
      for (const item of previews) {
        await queue.submit(item.url, item.metadata);
        sent++;
      }
    } catch (cause) {
      if (cause instanceof QueueRequestError && cause.code === "QUEUE_BUSY") setFull(true);
      else setError(cause instanceof Error ? cause.message : "Could not submit your links.");
    } finally {
      const remaining = previews.slice(sent);
      setInput(remaining.map((item) => item.url).join("\n"));
      setPreviews(remaining.length ? remaining : null);
      setBusy(false);
      if (sent) toast.success(`${sent} ${sent === 1 ? "song" : "songs"} added to analysis.`);
    }
  }

  return <>
    <form onSubmit={submit} className="space-y-6 rounded-2xl border border-border bg-card p-5 sm:p-8">
      <p className="text-sm text-muted-foreground">
        Paste public YouTube links. Review each detected title and thumbnail before adding them to the queue.
      </p>
      {!previews ? (
        <>
          <QueueLinkInput
            value={input}
            onChange={(value) => { setInput(value); setError(""); }}
            disabled={busy || previewing}
          />
          {previewing ? (
            <p role="status" className="text-sm text-muted-foreground">
              Checking YouTube titles…
            </p>
          ) : null}
        </>
      ) : (
        <div className="space-y-3">
          <p className="text-sm font-medium">Review {previews.length} {previews.length === 1 ? "video" : "videos"}</p>
          <ul className="space-y-3">
            {previews.map((item) => (
              <li key={item.url}>
                <QueueVideoPreview
                  title={item.metadata?.title}
                  url={item.url}
                  thumbnailUrl={queueVideoThumbnailUrl(item.url)}
                />
              </li>
            ))}
          </ul>
          {previews.some((item) => !item.metadata) && (
            <p className="text-xs text-muted-foreground">
              A title could not be detected for some links. They can still be queued.
            </p>
          )}
          <Button type="button" variant="ghost" size="sm" onClick={() => setPreviews(null)}>Edit links</Button>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button disabled={busy || previewing} size="lg" type="submit">
        {busy
          ? "Adding songs…"
          : previewing
            ? "Checking YouTube…"
            : previews
              ? `Add ${previews.length} to queue`
              : "Preview links"}
      </Button>
    </form>
    <Dialog open={full} onOpenChange={setFull}><DialogContent>
      <DialogHeader><DialogTitle>Try again in a little while</DialogTitle>
        <DialogDescription>
          We’re analyzing other songs right now. Your remaining links and previews are kept here.
        </DialogDescription>
      </DialogHeader>
      <Button onClick={() => setFull(false)}>Got it</Button>
    </DialogContent></Dialog>
  </>;
}
