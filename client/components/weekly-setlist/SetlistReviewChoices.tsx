import { useId } from "react";
import { suggestYouTubeSong } from "@shared/youtube-song-suggestion";
import type { SetlistComparison } from "@shared/setlist-comparison";
import { comparisonDifferences, comparisonKeyOptions } from "@/analysis/setlist-comparison";

export function SetlistReviewChoices({ comparison, useTitle, keyChoice, onTitle, onKey }: {
  comparison: SetlistComparison; useTitle: boolean; keyChoice: string | null;
  onTitle: (value: boolean) => void; onKey: (value: string | null) => void;
}) {
  const id = useId();
  const differences = comparisonDifferences(comparison);
  const options = comparisonKeyOptions(comparison);
  const sourceTitle = comparison.metadata?.title;
  const suggestion = sourceTitle ? suggestYouTubeSong(sourceTitle, comparison.metadata?.author) : null;
  const formatted = suggestion?.title ?? "";
  return <div className="space-y-5">
    {differences.title && sourceTitle && <fieldset className="space-y-2">
      <legend className="font-semibold">Song title</legend>
      <label className="flex gap-2 break-words"><input type="radio" name={id + "-title"}
        checked={!useTitle} onChange={() => onTitle(false)} /> Keep entered · {comparison.current.title}</label>
      <label className="flex gap-2 break-words"><input type="radio" name={id + "-title"}
        checked={useTitle} onChange={() => onTitle(true)} /> Use YouTube suggestion · {formatted}</label>
      {formatted !== sourceTitle &&
        <p className="text-sm text-muted-foreground">YouTube title · {sourceTitle}</p>}
    </fieldset>}
    {suggestion?.needsReview && <p className="text-sm text-muted-foreground">
      Check the video title and edit the song manually if needed.
    </p>}
    {options.length > 0 && <fieldset className="space-y-2">
      <legend className="font-semibold">Service key</legend>
      <label className="flex gap-2"><input type="radio" name={id + "-key"}
        checked={keyChoice === null} onChange={() => onKey(null)} />
        Keep entered · {comparison.current.key ?? "Empty"}</label>
      {options.map((option) => <label key={option.value} className="flex gap-2">
        <input type="radio" name={id + "-key"} checked={keyChoice === option.value}
          onChange={() => onKey(option.value)} /> {option.label} · {option.value}
      </label>)}
    </fieldset>}
    {comparison.metadataStatus === "unavailable" &&
      <p className="text-sm text-muted-foreground">YouTube title unavailable. Key estimates can still be reviewed.</p>}
  </div>;
}
