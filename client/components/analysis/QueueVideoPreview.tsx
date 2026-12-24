import type { ReactNode } from "react";
import { SongCardLayout } from "@/components/song-selection/SongCardLayout";

export function QueueVideoPreview({ title, url, children }: {
  title?: string; url: string; thumbnailUrl?: string; children?: ReactNode;
}) {
  return <div className="rounded-lg border border-border/70 bg-background/40 p-2">
    <SongCardLayout title={title ?? "Title unavailable"} url={url}>
      {children ?? <p className="text-xs text-muted-foreground">YouTube video</p>}
    </SongCardLayout>
  </div>;
}
