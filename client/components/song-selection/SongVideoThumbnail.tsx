import { useState } from "react";
import { Play } from "lucide-react";
import { SongThumbnailFallback } from "./SongThumbnailFallback";
import { getSongVideoId } from "@/lib/song-identity";

export function SongVideoThumbnail({
  url,
  title,
  featured = false,
  onError,
}: {
  url?: string | null;
  title?: string;
  featured?: boolean;
  onError?: () => void;
}) {
  const videoId = url ? getSongVideoId(url) : null;
  const [failedId, setFailedId] = useState<string | null>(null);
  const frame =
    "relative block overflow-hidden rounded-lg border border-border bg-muted";
  if (!videoId || failedId === videoId)
    return <SongThumbnailFallback videoId={videoId} title={title} featured={featured} />;
  const sizing = featured ? "" : "sm:w-40";
  return (
    <a
      className={`${frame} aspect-video w-full shrink-0 focus-visible:ring-2 focus-visible:ring-ring ${sizing}`}
      href={`https://www.youtube.com/watch?v=${videoId}`}
      target="_blank"
      rel="noreferrer"
      aria-label={
        title ? `Open YouTube video for ${title}` : "Open YouTube video"
      }
    >
      <img
        className="h-full w-full object-cover"
        src={`https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => { setFailedId(videoId); onError?.(); }}
      />
      <span
        className="absolute inset-0 flex items-center justify-center"
        aria-hidden="true"
      >
        <span className="rounded-full bg-black/70 p-2 text-white">
          <Play className="size-4 fill-current" />
        </span>
      </span>
    </a>
  );
}
