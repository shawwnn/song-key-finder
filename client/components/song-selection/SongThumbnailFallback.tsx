import { ImageOff } from "lucide-react";

export function SongThumbnailFallback({ videoId }: { videoId: string | null }) {
  const content = (
    <>
      <ImageOff className="size-5" aria-hidden="true" />
      <span className="sr-only">
        {videoId ? "Thumbnail unavailable" : "No video recorded"}
      </span>
    </>
  );
  const className =
    "flex aspect-video w-24 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground sm:w-40";
  return videoId ? (
    <a
      className={className}
      href={`https://www.youtube.com/watch?v=${videoId}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Open YouTube video"
    >
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
}
