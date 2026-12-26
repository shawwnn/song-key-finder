import { z } from "zod";
import { communitySummary } from "./community-types";
import type { SongPost } from "./song-post";
import { supabase } from "./supabase";

const postSchema = z.object({
  id: z.string().uuid(), poster_id: z.string().uuid(), poster_name: z.string(),
  song_id: z.string().uuid().nullable(), title: z.string(), artist: z.string().nullable(),
  source_url: z.string().nullable(), key_tonic: z.string(), mode: z.enum(["Major", "Minor"]),
  created_at: z.string(), deleted_at: z.string().nullable(),
});
const entrySchema = z.object({
  post: postSchema, summary: communitySummary, lastUsedOn: z.string().nullable(),
});
export type SongSort = "posted" | "title" | "used";
export type SongViewEntry = { post: SongPost; summary: z.infer<typeof communitySummary>; lastUsedOn: string | null };
export const SONG_VIEW_PAGE_SIZE = 20;

function mapPost(row: z.infer<typeof postSchema>): SongPost {
  return {
    id: row.id, posterId: row.poster_id, posterName: row.poster_name, songId: row.song_id,
    title: row.title, artist: row.artist, sourceUrl: row.source_url,
    keyTonic: row.key_tonic, mode: row.mode, createdAt: row.created_at, deletedAt: row.deleted_at,
  };
}

export async function listSongView(options: {
  mine: boolean; search: string; sort: SongSort; descending: boolean; offset: number; postId?: string;
}) {
  if (!supabase) throw new Error("Songs is unavailable.");
  const { data, error } = await supabase.rpc("list_song_view", {
    p_mine: options.mine, p_search: options.search.trim().slice(0, 100), p_sort: options.sort,
    p_desc: options.descending, p_offset: options.offset, p_post: options.postId ?? null,
  });
  if (error) throw new Error("Could not load Songs.");
  const rows = z.array(entrySchema).parse(data);
  return {
    entries: rows.slice(0, SONG_VIEW_PAGE_SIZE).map(({ post, ...rest }) => ({ post: mapPost(post), ...rest })),
    next: rows.length > SONG_VIEW_PAGE_SIZE ? options.offset + SONG_VIEW_PAGE_SIZE : undefined,
  };
}

function quote(value: string) {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

export async function searchSongPosts(search: string): Promise<SongPost[]> {
  if (!supabase) throw new Error("Songs is unavailable.");
  const term = search.trim().slice(0, 100);
  if (!term) return [];
  const pattern = quote(`%${term.replace(/[\\%_]/g, "\\$&")}%`);
  const { data, error } = await supabase.from("song_posts")
    .select("id,poster_id,poster_name,song_id,title,artist,source_url,key_tonic,mode,created_at,deleted_at")
    .is("deleted_at", null).or(`title.ilike.${pattern},artist.ilike.${pattern}`)
    .order("created_at", { ascending: false }).order("id").limit(20);
  if (error) throw new Error("Could not search recordings.");
  return z.array(postSchema).parse(data).map(mapPost);
}
