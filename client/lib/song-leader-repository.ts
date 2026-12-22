import { supabase } from "@/lib/supabase";
import { readSharedSongTool } from "./shared-song-tool";
import type { SongLeaderChoice, SongLeaderOption } from "./song-leader";

export async function readSongLeaderOptions(
  setlistId: string,
): Promise<SongLeaderOption[]> {
  return readSharedSongTool<SongLeaderOption[]>(setlistId, { action: "leaders" });
}

export async function updateSongLeader(
  setlistId: string,
  itemId: string,
  choice: SongLeaderChoice,
) {
  if (!supabase) throw new Error("Song Leader editing is unavailable.");
  const { error } = await supabase.rpc("update_setlist_song_leader", {
    p_setlist: setlistId,
    p_item: itemId,
    p_source: choice.source,
    p_leader: choice.source === "manual" ? choice.memberId : null,
  });
  if (error) throw new Error("Song Leader could not be saved.");
}
