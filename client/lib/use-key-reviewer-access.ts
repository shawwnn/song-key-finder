import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/auth/AuthProvider";
import { readCommunityContext } from "@/lib/community-read";

export function useKeyReviewerAccess() {
  const { status, user } = useAuth();
  return useQuery({
    queryKey: ["community-verification", "context", user?.id],
    queryFn: readCommunityContext, enabled: status === "signedIn" && Boolean(user?.id),
    retry: false, staleTime: 30_000,
  });
}
