import { useQuery } from "@tanstack/react-query";
import { readBulletinDraftCount } from "./bulletin-repository";

export const bulletinDraftCountKey = ["admin-bulletin-draft-count"] as const;

export function useBulletinDraftCount(enabled: boolean) {
  const query = useQuery({
    queryKey: bulletinDraftCountKey,
    queryFn: readBulletinDraftCount,
    enabled,
    refetchInterval: 60_000,
    retry: false,
  });
  return enabled ? (query.data ?? 0) : 0;
}
