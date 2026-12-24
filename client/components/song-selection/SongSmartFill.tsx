import { useEffect, useState } from "react";
import { LoaderCircle, WandSparkles } from "lucide-react";
import { formatSongTitle } from "@shared/song-title";
import { useYouTubeSmartFill } from "@/lib/use-youtube-smart-fill";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

export function SongSmartFill({ url, title, artist, onApply }: {
  url: string; title: string; artist: string;
  onApply: (title?: string, artist?: string) => void;
}) {
  const { proposal, loading, error, lookup, clear } = useYouTubeSmartFill(url);
  const [useTitle, setUseTitle] = useState(false);
  const [useArtist, setUseArtist] = useState(false);
  const formatted = proposal ? formatSongTitle(proposal.title) : "";
  useEffect(() => {
    if (!proposal) return;
    setUseTitle(!title.trim());
    setUseArtist(!artist.trim() && Boolean(proposal.author_name));
  }, [proposal, title, artist]);
  return <>
    <Button type="button" variant="secondary" size="sm" disabled={loading} onClick={() => void lookup()}>
      {loading ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : <WandSparkles />}
      {loading ? "Filling…" : "Smart Fill"}
    </Button>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <Dialog open={Boolean(proposal)} onOpenChange={(open) => { if (!open) clear(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Review YouTube suggestions</DialogTitle>
          <DialogDescription>Review these suggestions before changing the draft.</DialogDescription>
        </DialogHeader>
        {proposal && <div className="space-y-4 break-words text-sm">
          <fieldset className="space-y-2">
            <legend className="font-semibold">Song title</legend>
            <label className="flex gap-2"><input name="smart-fill-title" type="radio" checked={!useTitle}
              onChange={() => setUseTitle(false)} />Keep: {title || "Empty"}</label>
            <label className="flex gap-2"><input name="smart-fill-title" type="radio" checked={useTitle}
              onChange={() => setUseTitle(true)} />Use: {formatted}</label>
            {formatted !== proposal.title && <p>YouTube title · {proposal.title}</p>}
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="font-semibold">Artist / channel</legend>
            <label className="flex gap-2"><input name="smart-fill-artist" type="radio" checked={!useArtist}
              onChange={() => setUseArtist(false)} />Keep: {artist || "Empty"}</label>
            <label className="flex gap-2"><input name="smart-fill-artist" type="radio" checked={useArtist}
              onChange={() => setUseArtist(true)} />Use: {proposal.author_name || "Unavailable"}</label>
          </fieldset>
        </div>}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={clear}>Keep current details</Button>
          <Button type="button" onClick={() => {
            if (proposal) onApply(useTitle ? proposal.title : undefined,
              useArtist ? proposal.author_name : undefined);
            clear();
          }}>Use suggestion</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </>;
}
