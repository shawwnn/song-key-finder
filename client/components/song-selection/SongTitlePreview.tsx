import { useId } from "react";
import { formatSongTitle } from "@shared/song-title";

export function SongTitlePreview({
  title,
  keepSpelling,
  unchanged = false,
  onKeepSpelling,
}: {
  title: string;
  keepSpelling: boolean;
  unchanged?: boolean;
  onKeepSpelling: (keep: boolean) => void;
}) {
  const id = useId();
  if (!title.trim()) return null;
  const preview = keepSpelling || unchanged ? title.trim() : formatSongTitle(title);
  return (
    <div className="space-y-2 rounded-lg border border-border p-3 text-sm">
      <p aria-live="polite" className="break-words text-muted-foreground">
        Title preview <span className="font-medium text-foreground">{preview}</span>
      </p>
      <label htmlFor={id} className="flex items-center gap-2">
        <input id={id} type="checkbox" checked={keepSpelling}
          onChange={(event) => onKeepSpelling(event.target.checked)} />
        Keep my spelling
      </label>
    </div>
  );
}
