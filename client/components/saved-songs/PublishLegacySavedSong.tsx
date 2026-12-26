import { useState } from "react";
import { Button } from "@/components/ui/button";
import { publishSongPost } from "@/lib/song-post-repository";
import type { SavedSong } from "@/lib/saved-song";

export function PublishLegacySavedSong({ song, userId, posterName }: {
  song: SavedSong;
  userId: string;
  posterName: string;
}) {
  const [status, setStatus] = useState("");
  async function publish() {
    try {
      const result = await publishSongPost(userId, posterName, {
        songTitle: song.songTitle, artist: song.artist, sourceUrl: song.sourceUrl,
        keyTonic: song.keyTonic, mode: song.mode,
      });
      setStatus(result.kind === "existing" ? "Already posted." :
        result.kind === "deleted" ? "A deleted post needs review." : "Published to My Posts.");
    } catch { setStatus("Could not post this song."); }
  }
  return <span className="inline-flex items-center gap-2">
    <Button size="sm" variant="outline" onClick={() => void publish()}>Publish post</Button>
    {status && <span role="status" className="text-xs">{status}</span>}
  </span>;
}
