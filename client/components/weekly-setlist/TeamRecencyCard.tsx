import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { readTeamSongRecency } from "@/lib/weekly-setlist-repository";

export function TeamRecencyCard({ teamId }: { teamId?: string }) {
  const [songs, setSongs] = useState<
    Awaited<ReturnType<typeof readTeamSongRecency>>
  >([]);
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!teamId) return;
    void readTeamSongRecency(teamId)
      .then(setSongs)
      .catch(() => setStatus("Team recency unavailable."));
  }, [teamId]);
  const oldestFirst = [...songs].sort((left, right) => {
    if (!left.lastPerformedOn) return -1;
    if (!right.lastPerformedOn) return 1;
    return left.lastPerformedOn.localeCompare(right.lastPerformedOn);
  });
  return (
    <Card className="space-y-3 p-4">
      <h2 className="font-semibold">Team recency</h2>
      <p className="text-sm text-muted-foreground">
        Official repertoire · oldest first
      </p>
      {oldestFirst.length ? (
        <ol className="space-y-1 text-sm">
          {oldestFirst.map((song) => (
            <li key={song.songId}>
              {song.title} ·{" "}
              {song.lastPerformedOn
                ? `last ${song.lastPerformedOn.slice(0, 10)} · ${song.timesPerformed} times`
                : "No history"}
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-muted-foreground">
          {status || "No official repertoire recorded."}
        </p>
      )}
    </Card>
  );
}
