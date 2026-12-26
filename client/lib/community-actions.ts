import { supabase } from "./supabase";

export type CommunityAction =
  | { name: "acknowledge_community_review"; args: { p_post: string } }
  | { name: "suggest_community_key"; args: { p_post: string; p_key: string; p_mode: string } }
  | { name: "confirm_community_key"; args: { p_post: string; p_suggestion: string | null } }
  | { name: "withdraw_community_key"; args: { p_post: string } }
  | { name: "mark_community_key_changes"; args: { p_post: string; p_changes: boolean } }
  | { name: "override_community_key"; args: { p_post: string; p_suggestion: string | null; p_clear: boolean } }
  | { name: "dismiss_community_suggestion"; args: { p_post: string; p_suggestion: string } }
  | { name: "match_community_recording"; args: { p_post: string; p_existing: string } }
  | { name: "unlink_community_recording"; args: { p_post: string } };

export async function runCommunityAction(action: CommunityAction) {
  if (!supabase) throw new Error("Verification is unavailable.");
  const { error } = await supabase.rpc(action.name, action.args);
  if (error) throw new Error(error.code === "42501"
    ? "You do not have permission for this action."
    : "Could not save this change. Refresh and try again.");
}
