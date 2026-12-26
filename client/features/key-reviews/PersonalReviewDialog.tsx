import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CommunityKeyPicker, keyDraft } from "@/components/saved-songs/CommunityKeyPicker";
import { CommunityReviewChoices } from "@/components/saved-songs/CommunityReviewChoices";
import { CommunitySuggestDialog } from "@/components/saved-songs/CommunitySuggestDialog";
import { useCommunityAction } from "@/lib/use-community-action";
import type { PersonalReview } from "./personal-review-repository";

export function PersonalReviewDialog({ entry, history }: { entry: PersonalReview; history: boolean }) {
  const { post, summary } = entry;
  const [draft, setDraft] = useState(() => keyDraft(summary.key, summary.mode));
  const { act, busy, message } = useCommunityAction();
  const client = useQueryClient();
  async function save(action: Parameters<typeof act>[0]) {
    const saved = await act(action);
    if (saved) await client.invalidateQueries({ queryKey: ["personal-key-reviews"] });
    return saved;
  }
  const existing = summary.suggestions.find((item) => {
    const key = keyDraft(item.key, item.mode);
    return key.key === draft.key && key.minor === draft.minor;
  });
  const original = keyDraft(summary.key, summary.mode);
  const changed = draft.key !== original.key || draft.minor !== original.minor;
  return <Dialog>
    <DialogTrigger asChild><Button size="sm" variant="outline">
      {history ? "View review" : "Review key"}
    </Button></DialogTrigger>
    <DialogContent className="max-h-[85vh] overflow-y-auto" aria-describedby={undefined}>
      <DialogHeader><DialogTitle>Review {post.title}</DialogTitle></DialogHeader>
      {!history && <CommunityKeyPicker value={draft} onChange={setDraft}
        title={post.title} suggestions={summary.suggestions} />}
      {!history && changed && existing && !existing.mine && <Button disabled={busy}
        onClick={() => void save({ name: "confirm_community_key",
          args: { p_post: post.id, p_suggestion: existing.id } })}>Confirm selected key</Button>}
      {!history && changed && !existing && <CommunitySuggestDialog postId={post.id}
        current={`${summary.key} ${summary.mode}`} draft={draft} act={save} busy={busy} />}
      <CommunityReviewChoices postId={post.id} summary={summary}
        context={{ reviewer: !history, admin: false }} act={save} busy={busy} />
      {!history && summary.suggestions.some((item) => item.mine) && <Button variant="outline" disabled={busy}
        onClick={() => void save({ name: "acknowledge_community_review", args: { p_post: post.id } })}>
        Keep my suggestion and mark reviewed
      </Button>}
      <p role="status" className="text-sm text-muted-foreground">{message}</p>
    </DialogContent>
  </Dialog>;
}
