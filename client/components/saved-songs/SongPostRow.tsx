import type { ReactNode } from "react";
import type { SongPost } from "@/lib/song-post";
import { SongRowLayout } from "@/components/song-selection/SongRowLayout";
import { SongPostActions } from "./SongPostActions";

export function SongPostRow({
  post, owner, userId, lastUsedOn, onChanged, highlighted = false, verification, awaitingReview,
}: {
  verification?: ReactNode; post: SongPost; owner: boolean; userId?: string;
  lastUsedOn?: string; onChanged: () => void; highlighted?: boolean; awaitingReview?: boolean;
}) {
  return <article id={`song-post-${post.id}`} tabIndex={highlighted ? -1 : undefined}
    className={`border-b border-border py-3 transition-colors ${
      highlighted ? "rounded-lg bg-primary/5 ring-2 ring-primary/60" : ""}`}>
    <SongRowLayout title={post.title} url={post.sourceUrl}
      heading={<h2 className="break-words text-base font-semibold">{post.title}</h2>}
      actions={owner && userId ? <SongPostActions post={post} userId={userId} onChanged={onChanged} /> : undefined}>
      {post.artist && <p className="break-words text-sm text-muted-foreground">{post.artist}</p>}
      {verification ?? <p className="font-display text-lg font-semibold text-primary">
        {post.keyTonic} {post.mode}</p>}
      <p className="text-xs text-muted-foreground">
        {owner ? "Your post" : `Posted by ${post.posterName}`}
        {awaitingReview && " · Awaiting reviewer confirmation"}
        {lastUsedOn && ` · Last used ${lastUsedOn}`}
      </p>
    </SongRowLayout>
  </article>;
}
