import type { SongPost } from "@/lib/song-post";
import { EditSongPostDialog } from "./EditSongPostDialog";
import { deleteSongPost } from "@/lib/song-post-repository";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { SongCardLayout } from "@/components/song-selection/SongCardLayout";

export function SongPostRow({ post, owner, userId, lastUsedOn, onChanged, highlighted = false }: {
  post: SongPost; owner: boolean; userId?: string; lastUsedOn?: string; onChanged: () => void; highlighted?: boolean;
}) {
  return <article id={`song-post-${post.id}`} tabIndex={highlighted ? -1 : undefined}
    className={`border-b border-border py-4 transition-colors ${
      highlighted ? "rounded-lg bg-primary/5 ring-2 ring-primary/60" : ""}`}>
    <SongCardLayout title={post.title} url={post.sourceUrl}
      heading={<h2 className="break-words font-semibold">{post.title}</h2>}>
      {post.artist && <p className="text-sm text-muted-foreground">{post.artist}</p>}
      <p className="font-display text-lg font-semibold text-primary">{post.keyTonic} {post.mode}</p>
      <p className="text-xs text-muted-foreground">{owner ? "Your post" : `Posted by ${post.posterName}`}</p>
      <p className="text-xs text-muted-foreground">{lastUsedOn ? `Last used ${lastUsedOn}` : "No recorded use"}</p>
      {owner && userId && <div className="flex flex-wrap gap-2">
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
    </SongCardLayout>
  </article>;
}
