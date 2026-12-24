import { supabase } from "./supabase";
import { communityContext, communitySummary, type CommunitySummary } from "./community-types";
import { z } from "zod";

export async function readCommunityContext() {
  if (!supabase) throw new Error("Verification is unavailable.");
  const { data, error } = await supabase.rpc("community_review_context");
  if (error) throw new Error("Verification is unavailable.");
  return communityContext.parse(data);
}

export async function readCommunitySummaries(ids: string[]) {
  if (!supabase) throw new Error("Verification is unavailable.");
  const result: CommunitySummary[] = [];
  for (let index = 0; index < ids.length; index += 100) {
    const { data, error } = await supabase.rpc("read_community_verification", {
      p_posts: ids.slice(index, index + 100),
    });
    if (error) throw new Error("Verification is unavailable.");
    result.push(...z.array(communitySummary).parse(data));
  }
  return new Map(result.map((item) => [item.postId, item]));
}
