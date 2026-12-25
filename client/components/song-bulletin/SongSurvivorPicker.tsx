import type { DuplicatePreview } from "@/lib/song-bulletin";
import { SongIdentityCard } from "./SongIdentityCard";

export function SongSurvivorPicker({
  preview,
  keep,
  select,
  disabled,
}: {
  preview: DuplicatePreview;
  keep: string;
  select: (id: string) => void;
  disabled: boolean;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="font-semibold">Choose the song to keep</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {preview.songs.map((song) => (
          <div
            key={song.id}
            className="space-y-3 rounded-lg border border-border p-4"
          >
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="surviving-song"
                checked={keep === song.id}
                disabled={disabled}
                onChange={() => select(song.id)}
              />
              Keep {song.title} ({song.id.slice(0, 8)})
            </label>
            <SongIdentityCard song={song} preview={preview} />
          </div>
        ))}
      </div>
    </fieldset>
  );
}
