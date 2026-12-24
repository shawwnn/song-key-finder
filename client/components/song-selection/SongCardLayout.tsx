import { useState, type ReactNode } from "react";
import { getSongVideoId } from "@/lib/song-identity";
import { SongVideoThumbnail } from "./SongVideoThumbnail";

export function SongCardLayout({ title, url, heading, children }: {
  title: string; url?: string | null; heading?: ReactNode; children: ReactNode;
}) {
  const videoId = url ? getSongVideoId(url) : null;
  const [failedId, setFailedId] = useState<string | null>(null);
  const showThumbnail = Boolean(videoId && failedId !== videoId);
  return <div className="min-w-0 space-y-2">
    {heading ?? <h3 className="break-words font-semibold">{title}</h3>}
    <div className={showThumbnail ? "grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start gap-3" : ""}>
      <div className="min-w-0 space-y-2">
        {children}
        {videoId && !showThumbnail && <a className="text-sm text-primary underline"
          href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer">Open YouTube</a>}
      </div>
      {showThumbnail && <SongVideoThumbnail url={url} title={title} featured onError={() => setFailedId(videoId)} />}
    </div>
  </div>;
}
