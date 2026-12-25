import { z } from "zod";
import { supabase } from "./supabase";
import { communityAvatar } from "./community-types";

const reviewerList = z.array(z.object({ email: z.string(), active: z.boolean(), claimed: z.boolean() }));
const historyList = z.array(z.object({
  action: z.string(), detail: z.record(z.string(), z.unknown()), actor: communityAvatar.nullable(),
  at: z.string(),
}));

export async function listCommunityReviewers() {
  if (!supabase) throw new Error("Verification is unavailable.");
  const { data, error } = await supabase.rpc("admin_list_community_reviewers");
  if (error) throw new Error("Could not load reviewers.");
  return reviewerList.parse(data);
}

export async function setCommunityReviewer(email: string, active: boolean) {
  if (!supabase) throw new Error("Verification is unavailable.");
  const { error } = await supabase.rpc("admin_set_community_reviewer", { p_email: email, p_active: active });
  if (error) throw new Error("Could not update reviewer access.");
}

export async function readCommunityHistory(postId: string) {
  if (!supabase) throw new Error("Verification is unavailable.");
  const { data, error } = await supabase.rpc("admin_community_history", { p_post: postId });
  if (error) throw new Error("Could not load verification history.");
  return historyList.parse(data);
}
