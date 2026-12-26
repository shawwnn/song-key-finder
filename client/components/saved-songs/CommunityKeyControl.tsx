import { useEffect, useState } from "react";
import type { CommunityContext, CommunitySummary } from "@/lib/community-types";
import type { SongPost } from "@/lib/song-post";
import { useCommunityAction } from "@/lib/use-community-action";
import { CommunityKeyPicker } from "./CommunityKeyPicker";
import { findKeySuggestion, keyDraft, sameKeyDraft } from "@/lib/community-key-draft";
import { CommunityReviewDialog } from "./CommunityReviewDialog";
import { CommunitySuggestDialog } from "./CommunitySuggestDialog";

export function CommunityKeyControl({ post, owner, summary, context }: {
  post: SongPost; owner: boolean; summary: CommunitySummary; context?: CommunityContext;
}) {
  const [draft, setDraft] = useState(() => keyDraft(summary.key, summary.mode));
  const { act, busy, message } = useCommunityAction();
  useEffect(() => setDraft(keyDraft(summary.key, summary.mode)), [post.id, summary.key, summary.mode]);
  const original = keyDraft(summary.key, summary.mode);
  const selected = findKeySuggestion(summary.suggestions, draft);
  const dirty = !sameKeyDraft(draft, original);
  return <div className="space-y-1">
    <p className="font-display text-lg font-semibold text-primary">
      {summary.key} {summary.mode}
    </p>
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted-foreground">Suggest a key</span>
      <CommunityKeyPicker value={draft} onChange={setDraft} title={post.title} suggestions={summary.suggestions} />
      {dirty && selected &&
        <span className="text-xs text-muted-foreground">
          {selected.id === summary.mySuggestion ? "Your confirmation" : "Already suggested"}
        </span>}
      {dirty && !selected && <CommunitySuggestDialog postId={post.id} current={`${summary.key} ${summary.mode}`}
        draft={draft} act={async (action) => {
          const saved = await act(action);
          if (saved) setDraft(original);
          return saved;
        }} busy={busy} />}
      <CommunityReviewDialog {...{ post, owner, summary, act, busy, message }}
        context={context && { ...context, reviewer: false }} />
    </div>
    {summary.keyChanges && <p className="text-xs text-muted-foreground">Key changes during song</p>}
    {dirty && <p className="text-xs text-muted-foreground">Unsaved key selection</p>}
    <p role="status" className="sr-only">{message}</p>
  </div>;
}
