import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CommunityKeyPicker } from "@/components/saved-songs/CommunityKeyPicker";
import { findKeySuggestion, keyDraft, sameKeyDraft } from "@/lib/community-key-draft";
import { CommunityReviewChoices } from "@/components/saved-songs/CommunityReviewChoices";
import { CommunitySuggestDialog } from "@/components/saved-songs/CommunitySuggestDialog";
import { useCommunityAction } from "@/lib/use-community-action";
import type { PersonalReview } from "./personal-review-repository";

export function PersonalReviewDialog({ entry, history }: { entry: PersonalReview; history: boolean }) {
  const { post, summary } = entry;
  const [draft, setDraft] = useState(() => keyDraft(summary.key, summary.mode));
  const { act, busy, message } = useCommunityAction();
  useEffect(() => setDraft(keyDraft(summary.key, summary.mode)), [post.id, summary.key, summary.mode]);
  const existing = findKeySuggestion(summary.suggestions, draft);
  const original = keyDraft(summary.key, summary.mode);
  const changed = !sameKeyDraft(draft, original);
  return <Dialog>
    <DialogTrigger asChild><Button size="sm" variant="outline">
      {history ? "View review" : "Review key"}
    </Button></DialogTrigger>
    <DialogContent className="max-h-[85vh] w-[calc(100%_-_2rem)] overflow-y-auto" aria-describedby={undefined}>
      <DialogHeader><DialogTitle>{history ? "Review history" : "Review key"} · {post.title}</DialogTitle>
        <DialogDescription>Displayed key {summary.key} {summary.mode}</DialogDescription>
      </DialogHeader>
      {history && entry.reviewedAt && <p className="text-sm text-muted-foreground">
        Last reviewed {new Date(entry.reviewedAt).toLocaleString()}
      </p>}
      {!history && <div className="space-y-2">
        <p className="text-sm font-medium">Choose a different key</p>
        <CommunityKeyPicker value={draft} onChange={setDraft}
          title={post.title} suggestions={summary.suggestions} />
      </div>}
      <p className="text-sm font-medium">Available keys</p>
      {!history && changed && existing && !existing.mine && <Button disabled={busy}
        onClick={() => void act({ name: "confirm_community_key",
          args: { p_post: post.id, p_suggestion: existing.id } })}>Confirm selected key</Button>}
      {!history && changed && !existing && <CommunitySuggestDialog postId={post.id}
        current={`${summary.key} ${summary.mode}`} draft={draft} act={act} busy={busy} />}
      <CommunityReviewChoices postId={post.id} summary={summary}
        context={{ reviewer: !history, admin: false }} act={act} busy={busy} />
      {!history && summary.suggestions.some((item) => item.mine) && <Button variant="outline" disabled={busy}
        onClick={() => void act({ name: "acknowledge_community_review", args: { p_post: post.id } })}>
        Keep my suggestion and mark reviewed
      </Button>}
      <p role="status" className="text-sm text-muted-foreground">{message}</p>
    </DialogContent>
  </Dialog>;
}
