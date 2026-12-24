import { useQuery } from "@tanstack/react-query";
import { CommunityAvatars } from "@/components/saved-songs/CommunityAvatars";
import { readCommunitySummaries } from "@/lib/community-read";

export function PublishedVerificationStatus({ postId, userId }: { postId: string; userId: string }) {
  const result = useQuery({
    queryKey: ["community-verification", "published", userId, postId],
    queryFn: () => readCommunitySummaries([postId]), retry: false,
  });
  const summary = result.data?.get(postId);
  if (result.isLoading) return <p className="text-sm text-muted-foreground">Checking confirmations…</p>;
  if (!summary) return <p className="text-sm text-muted-foreground">Verification unavailable.</p>;
  return <div className="flex flex-wrap items-center gap-2 text-sm">
    <span className="font-semibold">{summary.key} {summary.mode}</span>
    <CommunityAvatars people={summary.avatars} count={summary.count} />
    <span>{summary.count ? `✓ ${summary.count}` : summary.adminOverride ? "Admin approved" : "Unconfirmed"}</span>
    {summary.keyChanges && <span className="text-muted-foreground">Key changes during song</span>}
  </div>;
}
