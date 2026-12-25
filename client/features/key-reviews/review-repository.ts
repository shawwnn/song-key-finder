import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { readCommunitySummaries } from "@/lib/community-read";

const postSchema = z.object({
  id: z.string().uuid(), poster_id: z.string().uuid(), title: z.string(),
  artist: z.string().nullable(), source_url: z.string().nullable(),
  created_at: z.string().datetime({ offset: true }),
});
export type ReviewPost = z.infer<typeof postSchema>;
export type ReviewCursor = Pick<ReviewPost, "created_at" | "id">;
export type ReviewPage = {
  posts: ReviewPost[];
  summaries: Awaited<ReturnType<typeof readCommunitySummaries>>;
  next: ReviewCursor | null;
};

const PAGE_SIZE = 20;

// PostgREST quoted values keep commas and parentheses inside the search value.
function quote(value: string) {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

export async function listReviewPage(search: string, cursor: ReviewCursor | null): Promise<ReviewPage> {
  if (!supabase) throw new Error("Key Reviews is not configured.");
  let query = supabase.from("song_posts").select("id,poster_id,title,artist,source_url,created_at")
    .is("deleted_at", null).order("created_at", { ascending: true })
    .order("id", { ascending: true }).limit(PAGE_SIZE + 1);
  const term = search.trim().slice(0, 100);
  if (term) {
    const pattern = quote(`%${term.replace(/[\\%_]/g, "\\$&")}%`);
    query = query.or(`title.ilike.${pattern},artist.ilike.${pattern}`);
  }
  if (cursor) {
    const at = quote(cursor.created_at);
    query = query.or(`created_at.gt.${at},and(created_at.eq.${at},id.gt.${cursor.id})`);
  }
  const { data, error } = await query;
  if (error) throw new Error("Could not load songs for review.");
  const rows = z.array(postSchema).parse(data);
  const posts = rows.slice(0, PAGE_SIZE);
  const last = posts[posts.length - 1];
  const next = rows.length > PAGE_SIZE && last ? { id: last.id, created_at: last.created_at } : null;
  const summaries = await readCommunitySummaries(posts.map((post) => post.id));
  return { posts, summaries, next };
}
