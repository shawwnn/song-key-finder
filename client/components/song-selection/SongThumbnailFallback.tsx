import { ImageOff } from "lucide-react";

export function SongThumbnailFallback({
  videoId,
  title,
  featured = false,
}: {
  videoId: string | null;
  title?: string;
  featured?: boolean;
}) {
  const content = (
    <>
      <ImageOff className="size-5" aria-hidden="true" />
      <span className={featured ? "text-xs" : "sr-only"}>
        {videoId ? "Thumbnail unavailable" : "No video recorded"}
      </span>
    </>
  );
  const className = [
    "flex aspect-video shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-muted",
    featured ? "max-h-48 w-full" : "w-24 sm:w-40",
    "text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring",
  ].join(" ");
  return videoId ? (
    <a
      className={className}
      href={`https://www.youtube.com/watch?v=${videoId}`}
      target="_blank"
      rel="noreferrer"
      aria-label={
        title ? `Open YouTube video for ${title}` : "Open YouTube video"
      }
    >
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
}
