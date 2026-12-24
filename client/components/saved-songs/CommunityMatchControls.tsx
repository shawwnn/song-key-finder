import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SongPost } from "@/lib/song-post";
import type { CommunityAct } from "./CommunityReviewChoices";

export function CommunityMatchControls({ post, posts, admin, linked, act, busy }: {
  post: SongPost; posts: SongPost[]; admin: boolean; linked: boolean; act: CommunityAct; busy: boolean;
}) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");
  const matches = posts.filter((item) => item.id !== post.id && search.trim() &&
    (item.title + " " + (item.artist ?? "")).toLowerCase().includes(search.toLowerCase())).slice(0, 20);
  return <div className="space-y-2 border-t border-border pt-3">
    <p className="text-sm font-medium">Recording match</p>
    <Input aria-label="Search for an existing recording" placeholder="Search song titles"
      value={search} onChange={(event) => { setSearch(event.target.value); setSelected(""); }} />
    <select aria-label="Existing recording" value={selected} onChange={(event) => setSelected(event.target.value)}
      className="min-h-10 w-full rounded-md border border-input bg-background px-2 text-sm">
      <option value="">Choose the same recording</option>
      {matches.map((item) => <option key={item.id} value={item.id}>
        {item.title} · {item.artist ?? "Unknown artist"} · {item.id.slice(0, 8)}
      </option>)}
    </select>
    <Button size="sm" variant="outline" disabled={!selected || busy} onClick={async () => {
      if (await act({ name: "match_community_recording", args: { p_post: post.id, p_existing: selected } })) {
        setSearch(""); setSelected("");
      }
    }}>Match recording</Button>
    {admin && linked && <Button size="sm" variant="ghost" disabled={busy} onClick={() => void act({
      name: "unlink_community_recording", args: { p_post: post.id },
    })}>Unlink post</Button>}
  </div>;
}
