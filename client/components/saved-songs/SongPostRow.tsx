import { useState } from "react";
import type { SongPost } from "@/lib/song-post";
import { EditSongPostDialog } from "./EditSongPostDialog";
import { deleteSongPost } from "@/lib/song-post-repository";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { validateSongUrl } from "@/lib/validate-song-url";

export function SongPostRow({ post, owner, userId, lastUsedOn, onChanged, highlighted = false }: {
  post: SongPost; owner: boolean; userId?: string; lastUsedOn?: string; onChanged: () => void; highlighted?: boolean;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const source = post.sourceUrl ? validateSongUrl(post.sourceUrl) : null;
  const videoId = source?.status === "valid" ? source.videoId : null;
  return <article id={`song-post-${post.id}`} tabIndex={highlighted ? -1 : undefined}
    className={`grid gap-3 border-b border-border py-4 transition-colors ${highlighted ? "rounded-lg bg-primary/5 ring-2 ring-primary/60" : ""} ${videoId ? "grid-cols-3 md:grid-cols-[minmax(0,1fr)_300px]" : "grid-cols-1"}`}>
    <div className="min-w-0 space-y-2">
      <h2 className="break-words font-semibold">{post.title}</h2>
      {post.artist && <p className="text-sm text-muted-foreground">{post.artist}</p>}
      <p className="font-display text-lg font-semibold text-primary">{post.keyTonic} {post.mode}</p>
      <p className="text-xs text-muted-foreground">{owner ? "Your post" : `Posted by ${post.posterName}`}</p>
      <p className="text-xs text-muted-foreground">{lastUsedOn ? `Last used ${lastUsedOn}` : "No recorded use"}</p>
      {owner && userId && <div className="col-span-3 flex gap-2">
        <EditSongPostDialog post={post} userId={userId} onSaved={onChanged} />
        <AlertDialog><AlertDialogTrigger asChild>
          <Button size="sm" variant="destructive">Delete</Button>
        </AlertDialogTrigger><AlertDialogContent><AlertDialogHeader>
          <AlertDialogTitle>Delete this post?</AlertDialogTitle>
          <AlertDialogDescription>Setlists using this song stay unchanged.</AlertDialogDescription>
        </AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={async () => { await deleteSongPost(post.id, userId); onChanged(); }}>
            Delete post
          </AlertDialogAction>
        </AlertDialogFooter></AlertDialogContent></AlertDialog>
      </div>}
    </div>
    {videoId && <a href={post.sourceUrl!} target="_blank" rel="noreferrer"
      className="col-span-2 self-start focus-visible:outline-2 focus-visible:outline-ring md:col-span-1">
      {imageFailed ? <span>Open YouTube</span> : <img
        src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`}
        alt={`Open YouTube video for ${post.title}`}
        className="aspect-video w-full object-cover"
        onError={() => setImageFailed(true)} />}
    </a>}
  </article>;
}
