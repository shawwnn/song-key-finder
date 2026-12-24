import { useState, type ReactNode } from "react";
import { getSongVideoId } from "@/lib/song-identity";
import { SongVideoThumbnail } from "./SongVideoThumbnail";

export function SongRowLayout({ title, url, heading, actions, children }: {
  title: string; url?: string | null; heading: ReactNode; actions?: ReactNode; children: ReactNode;
}) {
  const videoId = url ? getSongVideoId(url) : null;
  const [failedId, setFailedId] = useState<string | null>(null);
  const showThumbnail = Boolean(videoId && failedId !== videoId);
  return <div className="flex min-w-0 items-start gap-3">
    {showThumbnail && <div className="w-20 shrink-0 sm:w-24">
      <SongVideoThumbnail url={url} title={title} featured onError={() => setFailedId(videoId)} />
    </div>}
    <div className="min-w-0 flex-1 space-y-1">
      {heading}
      {children}
      {videoId && !showThumbnail && <a className="text-sm text-primary underline"
        href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer">
        Open YouTube
      </a>}
    </div>
    {actions && <div className="shrink-0">{actions}</div>}
  </div>;
}
