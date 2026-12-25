import { useEffect, useState } from "react";
import type { CommunityContext, CommunitySummary } from "@/lib/community-types";
import type { SongPost } from "@/lib/song-post";
import { useCommunityAction } from "@/lib/use-community-action";
import { Button } from "@/components/ui/button";
import { CommunityKeyPicker, keyDraft } from "./CommunityKeyPicker";
import { CommunityReviewDialog } from "./CommunityReviewDialog";
import { CommunitySuggestDialog } from "./CommunitySuggestDialog";

export function CommunityKeyControl({ post, posts, owner, summary, context }: {
  post: SongPost; posts: SongPost[]; owner: boolean; summary: CommunitySummary; context?: CommunityContext;
}) {
  const [draft, setDraft] = useState(() => keyDraft(summary.key, summary.mode));
  const { act, busy, message } = useCommunityAction();
  useEffect(() => setDraft(keyDraft(summary.key, summary.mode)), [post.id, summary.key, summary.mode]);
  const original = keyDraft(summary.key, summary.mode);
  const selected = summary.suggestions.find((item) =>
    keyDraft(item.key, item.mode).key === draft.key && (item.mode === "Minor") === draft.minor);
  const dirty = draft.key !== original.key || draft.minor !== original.minor;
  return <div className="space-y-1">
    <div className="flex flex-wrap items-center gap-2">
      <CommunityKeyPicker value={draft} onChange={setDraft} title={post.title} suggestions={summary.suggestions} />
      {dirty && selected && context?.reviewer && !selected.mine && selected.id !== summary.mySuggestion &&
        <Button size="sm" disabled={busy}
          onClick={() => void act({
            name: "confirm_community_key", args: { p_post: post.id, p_suggestion: selected.id },
          })}>
        Confirm key
      </Button>}
      {dirty && selected && (!context?.reviewer || selected.mine || selected.id === summary.mySuggestion) &&
        <span className="text-xs text-muted-foreground">
          {selected.id === summary.mySuggestion ? "Your confirmation" : "Already suggested"}
        </span>}
      {dirty && !selected && <CommunitySuggestDialog postId={post.id} current={`${summary.key} ${summary.mode}`}
        draft={draft} act={async (action) => {
          const saved = await act(action);
          if (saved) setDraft(original);
          return saved;
        }} busy={busy} />}
      <CommunityReviewDialog {...{ post, posts, owner, summary, context, act, busy, message }} />
    </div>
    {summary.keyChanges && <p className="text-xs text-muted-foreground">Key changes during song</p>}
    {dirty && <p className="text-xs text-muted-foreground">Unsaved key selection</p>}
    <p role="status" className="sr-only">{message}</p>
  </div>;
}
