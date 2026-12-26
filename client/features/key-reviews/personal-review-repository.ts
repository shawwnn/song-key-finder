import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { communitySummary } from "@/lib/community-types";

const entrySchema = z.object({
  post: z.object({
    id: z.string().uuid(), poster_id: z.string().uuid(), title: z.string(),
    artist: z.string().nullable(), source_url: z.string().nullable(),
    created_at: z.string().datetime({ offset: true }),
  }),
  summary: communitySummary,
  pendingAt: z.string().nullable(),
  reviewedAt: z.string().nullable(),
});

export type PersonalReview = z.infer<typeof entrySchema>;
export const REVIEW_PAGE_SIZE = 20;

export async function listPersonalReviews(search: string, offset: number, history: boolean) {
  if (!supabase) throw new Error("Key Reviews is unavailable.");
  const { data, error } = await supabase.rpc("list_personal_key_reviews", {
    p_search: search.trim().slice(0, 100), p_offset: offset, p_history: history,
  });
  if (error) throw new Error("Could not load personal reviews.");
  const entries = z.array(entrySchema).parse(data);
  return {
    entries: entries.slice(0, REVIEW_PAGE_SIZE),
    next: entries.length > REVIEW_PAGE_SIZE ? offset + REVIEW_PAGE_SIZE : undefined,
  };
}
