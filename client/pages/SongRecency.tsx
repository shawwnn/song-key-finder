import { useEffect, useState } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { Card } from "@/components/ui/card";
import { TeamRecencyCard } from "@/components/weekly-setlist/TeamRecencyCard";
import {
  listWeeklySetlistCorrectionMembers,
  readPersonalSongRecency,
  readWeeklySetlist,
} from "@/lib/weekly-setlist-repository";

// prettier-ignore
export default function SongRecency() {
  const { isAdmin, user } = useAuth();
  const [members, setMembers] = useState<{ id: string; name: string }[]>([]);
  const [memberId, setMemberId] = useState("");
  const [teamId, setTeamId] = useState("");
  const [songs, setSongs] = useState<Awaited<ReturnType<typeof readPersonalSongRecency>>>([]);
  const [status, setStatus] = useState("");
  useEffect(() => {
    void readWeeklySetlist()
      .then((setlist) => {
        setTeamId(setlist?.teamId ?? "");
        if (!isAdmin) { setMemberId(user?.id ?? ""); return []; }
        return setlist?.id ? listWeeklySetlistCorrectionMembers(setlist.id) : [];
      })
      .then((next) => { if (isAdmin) { setMembers(next); setMemberId(next[0]?.id ?? ""); } })
      .catch(() => setStatus("Could not load singers."));
  }, [isAdmin, user?.id]);
  useEffect(() => {
    if (!memberId) return;
    void readPersonalSongRecency(memberId).then(setSongs).catch(() => setStatus("Recency unavailable."));
  }, [memberId]);
  const oldestFirst = [...songs].sort((left, right) => left.lastPerformedOn.localeCompare(right.lastPerformedOn));
  if (!user) return <main className="p-4"><p>Sign in to view song recency.</p></main>;
  return (<main className="mx-auto w-full max-w-3xl space-y-4 px-4 py-8">
    <div><p className="text-sm">Planning bulletin</p><h1>Song recency</h1></div>
    <Card className="space-y-3 p-4">
      {isAdmin ? <><label htmlFor="recency-member">Singer</label>
        <select id="recency-member" aria-label="Singer" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
          <option value="">Choose singer</option>
          {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
        </select></> : <p className="text-sm">My history</p>}
      <p className="text-sm text-muted-foreground">
        Weekly assignments, with section leaders used for older entries.
      </p>
      <p className="text-sm text-muted-foreground">Longest gap first</p>
      {oldestFirst.length ? <ol className="space-y-1 text-sm">{oldestFirst.map((song) => <li key={song.songId}>
        {song.title} · last {song.lastPerformedOn.slice(0, 10)} · {song.timesPerformed} times
      </li>)}</ol> : <p className="text-sm text-muted-foreground">{status || "No past assignments recorded."}</p>}
    </Card><TeamRecencyCard teamId={teamId} />
  </main>);
}
