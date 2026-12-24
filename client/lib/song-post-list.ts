import type { SongPost } from "./song-post";
import { supabase } from "./supabase";

const columns = "id,poster_id,poster_name,song_id,title,artist,source_url,key_tonic,mode,created_at,deleted_at";

export async function listSongPosts(): Promise<SongPost[]> {
  if (!supabase) throw new Error("Songs is unavailable.");
  const { data, error } = await supabase.from("song_posts").select(columns)
    .is("deleted_at", null).order("created_at", { ascending: false });
  if (error) throw new Error("Could not load Songs.");
  return (data ?? []).map((row) => ({
    id: row.id, posterId: row.poster_id, posterName: row.poster_name, songId: row.song_id,
    title: row.title, artist: row.artist, sourceUrl: row.source_url,
    keyTonic: row.key_tonic, mode: row.mode, createdAt: row.created_at,
    deletedAt: row.deleted_at,
  })) as SongPost[];
}

export async function readVisibleSongUsage(songIds: string[]) {
  if (!supabase || songIds.length === 0) return new Map<string, string>();
  const { data, error } = await supabase.rpc("read_visible_song_usage", { p_song_ids: songIds });
  if (error) throw new Error("Could not load song use dates.");
  return new Map<string, string>((data ?? []).map((row: { song_id: string; last_used_on: string }) =>
    [row.song_id, row.last_used_on]));
}
