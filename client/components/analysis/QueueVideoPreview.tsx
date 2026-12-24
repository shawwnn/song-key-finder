export function QueueVideoPreview({ title, url, thumbnailUrl }: {
  title?: string;
  url: string;
  thumbnailUrl?: string;
}) {
  return (
    <div
      className={[
        "grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-center gap-3",
        "rounded-lg border border-border/70 bg-background/40 p-2",
      ].join(" ")}
    >
      <div className="min-w-0 space-y-1">
        <p className="truncate text-sm font-semibold text-foreground" title={title ?? "Title unavailable"}>
          {title ?? "Title unavailable"}
        </p>
        <a href={url} target="_blank" rel="noreferrer"
          className="block break-all text-xs text-muted-foreground underline-offset-4 hover:underline">
          {url}
        </a>
      </div>
      {thumbnailUrl ? (
        <img src={thumbnailUrl} alt="" loading="lazy"
          className="aspect-video w-full rounded-md bg-muted object-cover" />
      ) : (
        <div aria-label="Thumbnail unavailable" className="aspect-video w-full rounded-md bg-muted" />
      )}
    </div>
  );
}
