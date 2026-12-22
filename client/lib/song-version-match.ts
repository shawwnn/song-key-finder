import { supabase } from "@/lib/supabase";

export async function matchSongVersion(
  setlistId: string,
  title: string,
  key: string,
  url: string,
) {
  if (!key || !url) return [];
  if (!supabase) throw new Error("Version matching is unavailable.");
  const { data, error } = await supabase.rpc("match_setlist_song_version", {
    p_setlist: setlistId,
    p_title: title,
    p_key: key,
    p_url: url,
  });
  if (error) throw new Error("Version matching failed.");
  return ((data ?? []) as { song_id: string; version_id: string }[]).map(
    (row) => ({
      songId: row.song_id,
      versionId: row.version_id,
    }),
  );
}
