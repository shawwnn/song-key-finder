import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { AuthControl } from "@/components/auth/AuthControl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowUpRight } from "lucide-react";
import { formatServiceDate } from "@/lib/service-date";
import { getSetlistHistory, getSetlistSummaries } from "@/lib/setlist-edit-api";
import type {
  SetlistAuditEntry,
  SetlistSummary,
  SetlistSectionView,
} from "@shared/weekly-setlist-edit";

const dateTime = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  dateStyle: "medium",
  timeStyle: "short",
});
function formatTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateTime.format(date);
}

function SectionHistory({
  title,
  section,
}: {
  title: string;
  section: SetlistSectionView;
}) {
  return (
    <div className="min-w-0 space-y-2">
      <h4 className="font-semibold">{title}</h4>
      <p className="text-sm text-muted-foreground">
        {section.leader?.name ?? "No leader"}
      </p>
      <ol className="list-outside list-decimal space-y-2 pl-5 text-sm">
        {section.slots.map((song, index) => (
          <li key={index} className="break-words pl-1">
            {song ? (
              <>
                {song.title} · {song.key ?? "Key pending"}{" "}
                {song.youtubeUrl?.startsWith("https://") && (
                  <a
                    className="text-primary underline"
                    href={song.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    YouTube
                  </a>
                )}
              </>
            ) : (
              "Open slot"
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function HistoryContent() {
  const [params] = useSearchParams();
  const setlistId = params.get("setlistId") || undefined;
  const [entries, setEntries] = useState<SetlistAuditEntry[]>([]);
  const [weeks, setWeeks] = useState<SetlistSummary[]>([]);
  const [moreEntries, setMoreEntries] = useState(false);
  const [moreWeeks, setMoreWeeks] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setEntries([]);
    setWeeks([]);
    void Promise.all([getSetlistHistory(0, setlistId), getSetlistSummaries()])
      .then(([history, lists]) => {
        if (!active) return;
        setEntries(history.items);
        setMoreEntries(history.hasMore);
        setWeeks(lists.items);
        setMoreWeeks(lists.hasMore);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [setlistId]);

  async function loadMore(kind: "entries" | "weeks") {
    setBusy(true);
    setError("");
    try {
      if (kind === "entries") {
        const data = await getSetlistHistory(entries.length, setlistId);
        setEntries((old) => [...old, ...data.items]);
        setMoreEntries(data.hasMore);
      } else {
        const data = await getSetlistSummaries(weeks.length);
        setWeeks((old) => [...old, ...data.items]);
        setMoreWeeks(data.hasMore);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load history.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section aria-labelledby="weeks-title" className="space-y-3">
        <h2 id="weeks-title" className="text-xl font-semibold">
          Saved weeks
        </h2>
        {weeks.length ? (
          <ol aria-label="Weekly setlist history" className="space-y-4">
            {weeks.map((week) => (
              <li key={week.id}>
                <Card className="space-y-4 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                    <h3 className="text-base font-semibold">
                      <Link
                        className="inline-flex items-center gap-2 rounded-sm text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
                        to={`/weekly-setlist/${week.id}`}
                      >
                        <time dateTime={week.serviceDate}>{formatServiceDate(week.serviceDate)}</time>
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </Link>
                    </h3>
                    <span className="text-xs text-muted-foreground">Service date</span>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
                    <SectionHistory title="Praise" section={week.praise} />
                    <SectionHistory title="Worship" section={week.worship} />
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-muted-foreground">No saved weeks.</p>
        )}
        {moreWeeks && (
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => void loadMore("weeks")}
          >
            More weeks
          </Button>
        )}
      </section>
      <section aria-labelledby="audit-title" className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="audit-title" className="text-xl font-semibold">
            {setlistId ? "Week edit history" : "Edit history"}
          </h2>
          {setlistId && (
            <Button asChild variant="link">
              <Link to="/weekly-setlist/history">Show all edits</Link>
            </Button>
          )}
        </div>
        {entries.length ? (
          <ol className="space-y-3">
            {entries.map((entry) => (
              <li key={entry.id}>
                <Card className="space-y-1 p-4 text-sm">
                  <p className="font-medium">
                    {formatServiceDate(entry.serviceDate)} ·{" "}
                    {[
                      entry.section,
                      entry.position && `Slot ${entry.position}`,
                      entry.field.replace(/_/g, " "),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p>
                    <span title={entry.actorId}>{entry.actor}</span> ·{" "}
                    <time dateTime={entry.changedAt}>
                      {formatTime(entry.changedAt)} PHT
                    </time>
                  </p>
                  <p className="break-words text-muted-foreground">
                    Previous · {entry.previousValue ?? "Empty"}
                  </p>
                  <p className="break-words">
                    New · {entry.nextValue ?? "Empty"}
                  </p>
                </Card>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-muted-foreground">No edits recorded.</p>
        )}
        {moreEntries && (
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => void loadMore("entries")}
          >
            More edits
          </Button>
        )}
      </section>
      {loading && <p role="status">Loading history…</p>}
      {error && <p role="alert">{error}</p>}
    </>
  );
}

export default function SetlistHistory() {
  const { status } = useAuth();
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-3xl font-semibold">Setlist history</h1>
        <Button asChild variant="outline">
          <Link to="/weekly-setlist">Weekly setlist</Link>
        </Button>
      </div>
      {status === "signedIn" ? (
        <HistoryContent />
      ) : status === "loading" ? (
        <p role="status">Checking sign-in…</p>
      ) : (
        <>
          <p>Sign in with an approved account to view history.</p>
          <AuthControl />
        </>
      )}
    </main>
  );
}
