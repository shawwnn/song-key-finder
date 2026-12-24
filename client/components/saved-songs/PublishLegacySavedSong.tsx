import { useState } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { posterDisplayName } from "@/lib/poster-name";
import { publishSongPost } from "@/lib/song-post-repository";
import type { SavedSong } from "@/lib/saved-song";

export function PublishLegacySavedSong({ song }: { song: SavedSong }) {
  const { user } = useAuth();
  const [status, setStatus] = useState("");
  async function publish() {
    if (!user) return;
    try {
      const result = await publishSongPost(user.id, posterDisplayName(user), {
        songTitle: song.songTitle, artist: song.artist, sourceUrl: song.sourceUrl,
        keyTonic: song.keyTonic, mode: song.mode,
      });
      setStatus(result.kind === "existing" ? "Already posted." :
        result.kind === "deleted" ? "A deleted post needs review." : "Posted to Songs.");
    } catch { setStatus("Could not post this song."); }
  }
  return <span className="inline-flex items-center gap-2">
    <Button size="sm" variant="outline" onClick={() => void publish()}>Post to Songs</Button>
    {status && <span role="status" className="text-xs">{status}</span>}
  </span>;
}
