import type { SetlistComparison } from "@shared/setlist-comparison";
import { queueApi } from "./queue-api";
import { sameSnapshot } from "./setlist-comparison";
import { suggestYouTubeSong } from "@shared/youtube-song-suggestion";

export type ReviewTitleChoice = {
  title: string; artist?: string; key: string; url: string; itemId: string; versionId: string | null;
};
type ReviewResult =
  | { kind: "changed"; comparison: SetlistComparison | null }
  | { kind: "confirm"; count: number }
  | { kind: "title"; choice: ReviewTitleChoice }
  | { kind: "done" };

export async function applySetlistReview(
  item: string, reviewed: SetlistComparison, useTitle: boolean, key: string | null, confirmed: boolean,
): Promise<ReviewResult> {
  const fresh = (await queueApi.setlist(item)).comparison;
  if (!fresh || fresh.entry.id !== reviewed.entry.id || fresh.current.url !== reviewed.current.url) {
    return { kind: "changed", comparison: null };
  }
  if (fresh.entry.status !== "complete" || !sameSnapshot(fresh.current, reviewed.current)
    || (useTitle && fresh.metadata?.title !== reviewed.metadata?.title)) {
    return { kind: "changed", comparison: fresh };
  }
  if (useTitle && fresh.metadata) {
    const suggestion = suggestYouTubeSong(fresh.metadata.title, fresh.metadata.author);
    if (suggestion.needsReview) return { kind: "changed", comparison: fresh };
    return { kind: "title", choice: {
      itemId: fresh.current.itemId, versionId: fresh.current.versionId,
      title: suggestion.title, artist: suggestion.artist ?? undefined,
      key: key ?? fresh.current.key ?? "", url: fresh.current.url ?? "",
    } };
  }
  if (!key) return { kind: "done" };
  const result = await queueApi.applyComparison(item, {
    entryId: fresh.entry.id, expected: fresh.current, key, confirmed,
  });
  if (result.status === "confirmation_required") return { kind: "confirm", count: result.count };
  if (result.status === "conflict") {
    return { kind: "changed", comparison: (await queueApi.setlist(item)).comparison };
  }
  return { kind: "done" };
}
