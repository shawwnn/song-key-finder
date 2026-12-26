import type { ReactNode } from "react";
import { CheckCircle2, Clock3 } from "lucide-react";
import type { SongPost } from "@/lib/song-post";
import { SongRowLayout } from "@/components/song-selection/SongRowLayout";
import { SongPostActions } from "./SongPostActions";

export function SongPostRow({
  post, owner, userId, lastUsedOn, onChanged, highlighted = false, verification, reviewCount, recordingLinked = false,
}: {
  verification?: ReactNode; post: SongPost; owner: boolean; userId?: string; recordingLinked?: boolean;
  lastUsedOn?: string; onChanged: () => void; highlighted?: boolean; reviewCount?: number;
}) {
  return <article id={`song-post-${post.id}`} tabIndex={highlighted ? -1 : undefined}
    className={`border-b border-border py-3 transition-colors ${
      highlighted ? "rounded-lg bg-primary/5 ring-2 ring-primary/60" : ""}`}>
    <SongRowLayout title={post.title} url={post.sourceUrl}
      heading={<h2 className="break-words text-base font-semibold">{post.title}</h2>}
      actions={owner && userId ? <SongPostActions post={post} userId={userId} onChanged={onChanged}
        recordingLinked={recordingLinked} /> : undefined}>
      {post.artist && <p className="break-words text-sm text-muted-foreground">{post.artist}</p>}
      {verification ?? <p className="font-display text-lg font-semibold text-primary">
        {post.keyTonic} {post.mode}</p>}
      {reviewCount !== undefined && (reviewCount > 0
        ? <span className="inline-flex items-center gap-1.5 rounded-md bg-success/10 px-2 py-1 text-xs text-success">
          <CheckCircle2 className="size-3.5" aria-hidden="true" /> Confirmed
        </span>
        : <span className="inline-flex items-center gap-1.5 rounded-md bg-warning/10 px-2 py-1 text-xs text-warning">
          <Clock3 className="size-3.5" aria-hidden="true" /> Awaiting review
        </span>)}
      <p className="text-xs text-muted-foreground">
        {owner ? "Your post" : `Posted by ${post.posterName}`}
        {lastUsedOn && ` · Last used ${lastUsedOn}`}
      </p>
    </SongRowLayout>
  </article>;
}
