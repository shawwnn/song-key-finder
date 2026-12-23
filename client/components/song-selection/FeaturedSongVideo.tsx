import { ExternalLink } from "lucide-react";
import { SongVideoThumbnail } from "./SongVideoThumbnail";

export function FeaturedSongVideo({ videoId, title }: { videoId: string; title: string }) {
  const url = `https://www.youtube.com/watch?v=${videoId}`;
  return (
    <div className="min-w-0 space-y-1">
      <SongVideoThumbnail url={url} title={title} featured />
      <div className="flex justify-end">
        <a href={url} target="_blank" rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm text-primary underline-offset-4 hover:underline">
          Open YouTube <ExternalLink className="size-3.5" aria-hidden="true" />
          <span className="sr-only"> for {title} (opens in new tab)</span>
        </a>
      </div>
    </div>
  );
}
