import { SongRowLayout } from "@/components/song-selection/SongRowLayout";
import { CommunityAvatars } from "@/components/saved-songs/CommunityAvatars";
import { PersonalReviewDialog } from "./PersonalReviewDialog";
import type { PersonalReview } from "./personal-review-repository";

export function PersonalReviewRow({ entry, history }: { entry: PersonalReview; history: boolean }) {
  const { post, summary } = entry;
  return <article className="border-b border-border py-4">
    <SongRowLayout title={post.title} url={post.source_url}
      heading={<h2 className="break-words font-semibold">{post.title}</h2>}>
      {post.artist && <p className="text-sm text-muted-foreground">{post.artist}</p>}
      <p className="font-display text-lg font-semibold text-primary">
        <span className="sr-only">Displayed key </span>{summary.key} {summary.mode}
      </p>
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <CommunityAvatars people={summary.avatars} count={summary.count} />
        <span>{summary.count} confirmations</span>
        {summary.count > 0 && <span>· {
          summary.mySuggestion ? "Previously confirmed" : "Confirmed by another reviewer"
        }</span>}
      </div>
      <PersonalReviewDialog entry={entry} history={history} />
    </SongRowLayout>
  </article>;
}
