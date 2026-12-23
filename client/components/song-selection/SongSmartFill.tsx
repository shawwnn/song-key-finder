import { LoaderCircle, WandSparkles } from "lucide-react";
import { formatSongTitle } from "@shared/song-title";
import { useYouTubeSmartFill } from "@/lib/use-youtube-smart-fill";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

export function SongSmartFill({ url, title, artist, onApply }: {
  url: string; title: string; artist: string;
  onApply: (title: string, artist?: string) => void;
}) {
  const { proposal, loading, error, lookup, clear } = useYouTubeSmartFill(url);
  const formatted = proposal ? formatSongTitle(proposal.title) : "";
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
        {proposal && <div className="space-y-2 break-words text-sm">
          <p>Current title · {title || "Empty"}</p>
          <p>Suggested title · {formatted}</p>
          {formatted !== proposal.title && <p>YouTube title · {proposal.title}</p>}
          <p>Current artist · {artist || "Empty"}</p>
          <p>YouTube author or channel · {proposal.author_name || "Unavailable"}</p>
        </div>}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={clear}>Keep current details</Button>
          <Button type="button" onClick={() => {
            if (proposal) onApply(proposal.title, proposal.author_name);
            clear();
          }}>Use suggestion</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </>;
}
