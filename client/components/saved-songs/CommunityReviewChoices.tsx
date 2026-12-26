import { Button } from "@/components/ui/button";
import type { CommunityAction } from "@/lib/community-actions";
import type { CommunityContext, CommunitySummary } from "@/lib/community-types";

export type CommunityAct = (action: CommunityAction) => Promise<boolean>;
export function CommunityReviewChoices({ postId, summary, context, act, busy }: {
  postId: string; summary: CommunitySummary; context?: CommunityContext; act: CommunityAct; busy: boolean;
}) {
  const choices = summary.suggestions.length ? summary.suggestions : summary.recordingId ? [] : [
    { id: null, key: summary.key, mode: summary.mode, mine: false, count: 0 },
  ];
  return <ul className="space-y-2">
    {choices.map((choice) => <li key={choice.id ?? "original"}
      className="flex flex-wrap items-center gap-2 rounded-md border border-border p-3">
      <span className="mr-auto text-sm">
        {choice.key} {choice.mode} · {choice.count} confirmed
        {choice.mine && " · Your suggestion"}
      </span>
      {context?.reviewer && !choice.mine && (choice.id === null || summary.mySuggestion !== choice.id || summary.needsReview === true) &&
        <Button size="sm" variant="outline" disabled={busy} onClick={() => void act({
          name: "confirm_community_key", args: { p_post: postId, p_suggestion: choice.id },
        })}>Confirm {choice.key} {choice.mode}</Button>}
      {context?.admin && <>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => void act({
          name: "override_community_key", args: { p_post: postId, p_suggestion: choice.id, p_clear: false },
        })}>Approve as admin</Button>
        {choice.id && <Button size="sm" variant="ghost" disabled={busy} onClick={() => void act({
          name: "dismiss_community_suggestion", args: { p_post: postId, p_suggestion: choice.id! },
        })}>Dismiss</Button>}
      </>}
    </li>)}
  </ul>;
}
