import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader } from "@/components/ui/dialog";
import { DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import type { CommunityContext, CommunitySummary } from "@/lib/community-types";
import type { SongPost } from "@/lib/song-post";
import { CommunityHistory } from "./CommunityHistory";
import { CommunityAvatars } from "./CommunityAvatars";
import { CommunityMatchControls } from "./CommunityMatchControls";
import { CommunityReviewChoices, type CommunityAct } from "./CommunityReviewChoices";
export function CommunityReviewDialog({ post, posts, owner, summary, context, act, busy, message }: {
  post: SongPost; posts: SongPost[]; owner: boolean; summary: CommunitySummary;
  context?: CommunityContext; act: CommunityAct; busy: boolean; message: string;
}) {
  return <Dialog>
    <DialogTrigger asChild>
      <Button variant="ghost" size="sm" className="gap-2"
        aria-label={`View ${summary.count} confirmations for ${post.title}`}>
        <CommunityAvatars people={summary.avatars} count={summary.count} />
        {summary.count ? <span className="text-success">✓ {summary.count}</span>
          : summary.adminOverride ? "Admin approved" : "Unconfirmed"}
      </Button>
    </DialogTrigger>
    <DialogContent className="max-h-[85vh] overflow-y-auto">
      <DialogHeader><DialogTitle>{post.title}</DialogTitle>
        <DialogDescription>Key confirmations and suggested corrections</DialogDescription></DialogHeader>
      {summary.adminOverride && <p className="text-sm text-primary">Admin approved</p>}
      <ul className="flex flex-wrap gap-2 text-sm">
        {summary.avatars.map((person, index) => <li key={index} className="flex items-center gap-1">
          <CommunityAvatars people={[person]} count={1} />{person.name ?? person.initial ?? "Member"}
        </li>)}
      </ul>
      <CommunityReviewChoices {...{ summary, context, act, busy }} postId={post.id} />
      {context?.reviewer && summary.mySuggestion && <Button variant="outline" disabled={busy}
        onClick={() => act({ name: "withdraw_community_key", args: { p_post: post.id } })}>Withdraw</Button>}
      {context?.reviewer && <label className="flex items-center gap-2 text-sm">
        <Checkbox checked={summary.keyChanges} disabled={busy} onCheckedChange={(checked) => void act({
          name: "mark_community_key_changes", args: { p_post: post.id, p_changes: checked === true },
        })} /> Key changes during song
      </label>}
      {context?.admin && summary.adminOverride && <Button variant="outline" disabled={busy} onClick={() => void act({
        name: "override_community_key", args: { p_post: post.id, p_suggestion: null, p_clear: true },
      })}>Clear admin approval</Button>}
      {owner && <CommunityMatchControls {...{ post, posts, act, busy }} admin={false} linked={false} />}
      {context?.admin && summary.recordingId && <Button variant="outline" disabled={busy}
        onClick={() => void act({ name: "unlink_community_recording", args: { p_post: post.id } })}>
        Unlink post</Button>}
      {context?.admin && <CommunityHistory postId={post.id} />}
      <p role="status" className="text-sm text-muted-foreground">{message}</p>
    </DialogContent>
  </Dialog>;
}
