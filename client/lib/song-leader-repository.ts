import { supabase } from "@/lib/supabase";
import type { SongLeaderChoice, SongLeaderOption } from "./song-leader";

export async function readSongLeaderOptions(
  setlistId: string,
): Promise<SongLeaderOption[]> {
  if (!supabase) throw new Error("Singer roster is unavailable.");
  const { data, error } = await supabase.rpc("read_setlist_song_leaders", {
    p_setlist: setlistId,
  });
  if (error) throw new Error("Singer roster could not be loaded.");
  return (data ?? []) as SongLeaderOption[];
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
