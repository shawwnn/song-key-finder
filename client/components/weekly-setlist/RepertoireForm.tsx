import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import * as setlistRepository from "@/lib/weekly-setlist-repository";

// prettier-ignore
export default function RepertoireForm({ teamId }: { teamId: string }) {
  const [songs, setSongs] = useState<{ id: string; title: string }[]>([]);
  const [current, setCurrent] = useState<string[]>([]), [status, setStatus] = useState("");
  useEffect(() => {
    void Promise.all([
      setlistRepository.listWeeklySetlistCorrectionSongs(),
      setlistRepository.readTeamRepertoire(teamId),
    ])
      .then(([catalog, selected]) => {
        setSongs(catalog);
        setCurrent(selected.map((song) => song.songId));
      })
      .catch(() => setStatus("Could not load repertoire."));
  }, [teamId]);
  function update(songId: string, include: boolean) {
    void setlistRepository.setTeamRepertoireMembership(teamId, songId, include).then(
      () => setCurrent(include ? [...current, songId] : current.filter((id) => id !== songId)),
      () => setStatus("Could not update repertoire."),
    );
  }
  const matching = (include: boolean) =>
    songs.filter((song) => current.includes(song.id) === include);
  // prettier-ignore
  return (<form className="mt-6 space-y-3 border-t pt-4"
    onSubmit={(event) => {
      event.preventDefault(); const id = String(new FormData(event.currentTarget).get("songId") ?? "");
      if (id) void update(id, true);
    }}>
    <h2 className="font-semibold">Manage repertoire</h2>
    <select name="songId" aria-label="Add repertoire song" defaultValue="" required>
      <option value="">Choose catalog song</option>
      {matching(false).map((song) => <option key={song.id} value={song.id}>{song.title}</option>)}
    </select>
    <Button type="submit">Add to repertoire</Button>
    <ul className="space-y-2">{matching(true).map((song) => <li key={song.id} className="flex justify-between gap-2">
      <span>{song.title}</span>
      <Button type="button" size="sm" variant="outline" onClick={() => void update(song.id, false)}>Remove</Button>
    </li>)}</ul>
    <p role="status" className="text-sm text-muted-foreground">{status}</p>
  </form>);
}
