import type { SongLeaderChoice, SongSection } from "@/lib/song-leader";
import { parseSongLeaderChoice } from "@/lib/song-leader-choice";
import { useSongLeaderOptions } from "@/lib/use-song-leader-options";

export function SongLeaderSelect({
  setlistId,
  section,
  choice,
  onChange,
}: {
  setlistId: string;
  section: SongSection;
  choice: SongLeaderChoice;
  onChange: (choice: SongLeaderChoice) => void;
}) {
  const { options, loading, error } = useSongLeaderOptions(setlistId);
  const suggested = options.find((option) =>
    section === "praise" ? option.praise_suggested : option.worship_suggested,
  );
  const value =
    choice.source === "suggested" ? "suggested" : (choice.memberId ?? "none");
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-semibold">Song Leader (optional)</span>
      <select
        className="block min-h-10 w-full rounded-md border border-border bg-background px-3"
        value={value}
        disabled={loading || !!error}
        onChange={(event) =>
          onChange(parseSongLeaderChoice(event.target.value))
        }
      >
        <option value="suggested">
          {loading
            ? "Loading singers…"
            : `Section suggestion · ${suggested?.display_name ?? "None"}`}
        </option>
        <option value="none">No leader</option>
        {options.map((option) => (
          <option key={option.member_id} value={option.member_id}>
            {option.display_name}
          </option>
        ))}
      </select>

      {error && <span role="alert">{error}</span>}
    </label>
  );
}
