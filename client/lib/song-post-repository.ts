import { supabase } from "./supabase";
import { songPostInputSchema, type SongPostInput } from "./song-post";

export const POST_COLUMNS =
  "id,poster_id,song_id,title,artist,source_url,key_tonic,mode,created_at,deleted_at";

export async function findPostMatch(poster: string, input: SongPostInput) {
  if (!supabase || !input.videoId) return null;
  const { data, error } = await supabase.from("song_posts").select(POST_COLUMNS)
    .eq("poster_id", poster).eq("video_id", input.videoId)
    .eq("detected_key", input.keyTonic).eq("detected_mode", input.mode)
    .order("deleted_at", { ascending: true, nullsFirst: true }).limit(1).maybeSingle();
  if (error) throw new Error("Could not check existing posts.");
  return data;
}

export async function publishSongPost(poster: string, posterName: string, raw: unknown, confirmed = false) {
  if (!supabase) throw new Error("Songs is unavailable.");
  const input = songPostInputSchema.parse(raw);
  const match = await findPostMatch(poster, input);
  if (match?.deleted_at && confirmed) {
    const { data, error } = await supabase.from("song_posts").update({ deleted_at: null })
      .eq("id", match.id).eq("poster_id", poster).select(POST_COLUMNS).single();
    if (error || !data) throw new Error("Could not restore the post.");
    return { kind: "published" as const, post: data };
  }
  if (match) return { kind: match.deleted_at ? "deleted" as const : "existing" as const, post: match };
  const { data, error } = await supabase.from("song_posts").insert({
    poster_id: poster, poster_name: posterName, title: input.songTitle, artist: input.artist,
    source_url: input.sourceUrl, video_id: input.videoId, key_tonic: input.keyTonic,
    mode: input.mode, detected_key: input.keyTonic, detected_mode: input.mode,
  }).select(POST_COLUMNS).single();
  if (error?.code === "23505") {
    const existing = await findPostMatch(poster, input);
    if (existing && !existing.deleted_at) return { kind: "existing" as const, post: existing };
  }
  if (error || !data) throw new Error("Could not publish the analysis.");
  return { kind: "published" as const, post: data };
}

export async function updateSongPost(id: string, poster: string, raw: unknown) {
  if (!supabase) throw new Error("Songs is unavailable.");
  const input = songPostInputSchema.parse(raw);
  const { data, error } = await supabase.from("song_posts").update({
    title: input.songTitle, artist: input.artist, source_url: input.sourceUrl,
    key_tonic: input.keyTonic, mode: input.mode, updated_at: new Date().toISOString(),
  }).eq("id", id).eq("poster_id", poster).select(POST_COLUMNS).single();
  if (error?.code === "22023" && error.message.includes("unlink")) {
    throw new Error("This recording is linked. Ask an admin to unlink it before changing the YouTube link.");
  }
  if (error || !data) throw new Error("Could not update this post.");
  return data;
}

export async function deleteSongPost(id: string, poster: string) {
  if (!supabase) throw new Error("Songs is unavailable.");
  const { data, error } = await supabase.from("song_posts")
    .update({ deleted_at: new Date().toISOString() }).eq("id", id).eq("poster_id", poster)
    .select("id").maybeSingle();
  if (error || !data) throw new Error("Could not delete this post.");
}
