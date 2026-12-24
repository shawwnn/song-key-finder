import { useState } from "react";
import type { SongPost } from "@/lib/song-post";
import { validateSongUrl } from "@/lib/validate-song-url";

export function SongPostRow({ post, owner }: { post: SongPost; owner: boolean }) {
  const [imageFailed, setImageFailed] = useState(false);
  const source = post.sourceUrl ? validateSongUrl(post.sourceUrl) : null;
  const videoId = source?.status === "valid" ? source.videoId : null;
  return <article className={`grid gap-3 border-b border-border py-4 ${videoId ? "grid-cols-3" : "grid-cols-1"}`}>
    <div className="min-w-0 space-y-2">
      <h2 className="break-words font-semibold">{post.title}</h2>
      {post.artist && <p className="text-sm text-muted-foreground">{post.artist}</p>}
      <p className="font-display text-lg font-semibold text-primary">{post.keyTonic} {post.mode}</p>
      <p className="text-xs text-muted-foreground">{owner ? "Your post" : "Community post"}</p>
    </div>
    {videoId && <a href={post.sourceUrl!} target="_blank" rel="noreferrer"
      className="col-span-2 self-start focus-visible:outline-2 focus-visible:outline-ring">
      {imageFailed ? <span>Open YouTube</span> : <img
        src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`}
        alt={`Open YouTube video for ${post.title}`}
        className="aspect-video w-full object-cover"
        onError={() => setImageFailed(true)} />}
    </a>}
  </article>;
}
