import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { AuthControl } from "@/components/auth/AuthControl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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

function SectionHistory({ section }: { section: SetlistSectionView }) {
  return (
    <div className="min-w-40 space-y-1">
      <p className="text-muted-foreground">
        {section.leader?.name ?? "No leader"}
      </p>
      <ol className="list-inside list-decimal space-y-1">
        {section.slots.map((song, index) => (
          <li key={index}>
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
          <Table aria-label="Weekly setlist history">
            <TableHeader>
              <TableRow>
                <TableHead>Service date</TableHead>
                <TableHead>Praise</TableHead>
                <TableHead>Worship</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {weeks.map((week) => (
                <TableRow key={week.id}>
                  <TableCell>
                    <Link
                      className="text-primary underline"
                      to={`/weekly-setlist/${week.id}`}
                    >
                      {formatServiceDate(week.serviceDate)}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <SectionHistory section={week.praise} />
                  </TableCell>
                  <TableCell>
                    <SectionHistory section={week.worship} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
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
      <div className="flex flex-wrap items-center justify-between gap-3">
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
