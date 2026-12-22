import { VideoReference } from "./VideoReference";
import { SongVideoThumbnail } from "@/components/song-selection/SongVideoThumbnail";
import type { DuplicatePreview } from "@/lib/song-bulletin";

export function SongIdentityCard({
  song,
  preview,
}: {
  song: DuplicatePreview["songs"][number];
  preview: DuplicatePreview;
}) {
  const versions = preview.versions.filter(
    (version) => version.song_id === song.id,
  );
  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold">{song.title}</h3>
      <p className="break-all text-xs text-muted-foreground">{song.id}</p>
      {versions.length ? (
        <ul className="space-y-2 text-sm">
          {versions.map((version, index) => (
            <li key={index} className="rounded-md border border-border p-2">
              <p>
                Key {version.key || "Not set"} ·{" "}
                {version.artist || "Artist not set"}
              </p>
              {version.url && (
                <>
                  <SongVideoThumbnail url={version.url} title={song.title} />
                  <VideoReference url={version.url} />
                </>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No versions recorded.</p>
      )}
    </div>
  );
}
