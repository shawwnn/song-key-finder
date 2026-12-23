import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SongSearchResults } from "@/components/song-selection/SongSearchResults";
import { SongSelectionFields, type SelectionFields } from "@/components/song-selection/SongSelectionFields";
import { SongLeaderSelect } from "@/components/song-selection/SongLeaderSelect";
import { SongExactConfirmation } from "@/components/song-selection/SongExactConfirmation";
import type { SongLeaderChoice } from "@/lib/song-leader";
import type { SongMatch } from "@/lib/song-selection";
import { sampleMatches, sampleTitle, sampleUrl } from "./fixtures";
export function SearchPreview() {
  const [query, setQuery] = useState(sampleTitle);
  const [title, setTitle] = useState("");
  const [fields, setFields] = useState<SelectionFields>({ key: "", url: "", artist: "" });
  const [leader, setLeader] = useState<SongLeaderChoice>({ source: "suggested", memberId: null });
  const [confirm, setConfirm] = useState(false);
  const [status, setStatus] = useState("");
  const matches = sampleMatches.filter((song) => song.title.toLowerCase().includes(query.trim().toLowerCase()));
  function choose(match?: SongMatch) {
    setTitle(match?.title ?? query.trim());
    setFields({ key: match?.preview?.key ?? "", url: match?.preview?.youtubeUrl ?? "",
      artist: match?.preview?.artist ?? "" });
    setLeader({ source: "suggested", memberId: null });
    setConfirm(false); setStatus("");
  }
  if (!title) return <div className="space-y-3">
    <label className="block space-y-1"><span>Song title</span>
      <Input placeholder="Enter song title" value={query} maxLength={200}
        onChange={(event) => setQuery(event.target.value)} />
    </label>
    <SongSearchResults query={query} matches={query.trim() ? matches : []} loading={false}
      error="" onSelect={choose} onCreate={() => choose()} />
  </div>;
  return <form className="space-y-3" onSubmit={(event) => {
    event.preventDefault();
    if (title === sampleTitle && fields.key === "G" && fields.url === sampleUrl) setConfirm(true);
    else setStatus("Sample choice recorded locally.");
  }}>
    <h2 className="text-xl font-bold">{title}</h2>
    <SongSelectionFields fields={fields} onChange={(field, value) => {
      setFields((current) => ({ ...current, [field]: value })); setConfirm(false); setStatus("");
    }} />
    <SongLeaderSelect setlistId="sample" section="praise" choice={leader} onChange={setLeader} />
    {confirm && <SongExactConfirmation matches={[{ songId: sampleMatches[0].songId, versionId: "sample" }]}
      songs={sampleMatches} onReuse={() => { setConfirm(false); setStatus("Sample version reused."); }}
      onKeep={() => { setConfirm(false); setStatus("Sample details kept."); }} onCancel={() => setConfirm(false)} />}
    <div className="flex flex-wrap gap-2"><Button type="submit">Save song</Button>
      <Button type="button" variant="ghost" onClick={() => setTitle("")}>Back</Button></div>
    <p role="status">{status}</p>
  </form>;
}
