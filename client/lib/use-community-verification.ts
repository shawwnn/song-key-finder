import { useQuery } from "@tanstack/react-query";
import { readCommunityContext, readCommunitySummaries } from "./community-read";

export function useCommunityVerification(ids: string[], userId?: string, revision = 0) {
  const context = useQuery({
    queryKey: ["community-verification", "context", userId],
    queryFn: readCommunityContext,
    enabled: Boolean(userId),
    retry: false,
    staleTime: 30_000,
  });
  const summaries = useQuery({
    queryKey: ["community-verification", "summaries", userId, ids, revision],
    queryFn: () => readCommunitySummaries(ids),
    enabled: Boolean(userId && ids.length),
    retry: false,
    staleTime: 15_000,
    refetchInterval: 60_000,
  });
  return { context: context.data, summaries: summaries.data, failed: context.isError || summaries.isError };
}
