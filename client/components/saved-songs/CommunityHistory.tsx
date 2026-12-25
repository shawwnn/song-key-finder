import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { readCommunityHistory } from "@/lib/community-admin";
import { useAuth } from "@/auth/AuthProvider";

export function CommunityHistory({ postId }: { postId: string }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const history = useQuery({
    queryKey: ["community-verification", "history", user?.id, postId],
    queryFn: () => readCommunityHistory(postId), enabled: open, retry: false,
  });
  return <div className="space-y-2">
    <Button variant="outline" size="sm" onClick={() => setOpen(!open)} aria-expanded={open}>
      {open ? "Hide history" : "View review history"}
    </Button>
    {open && history.isLoading && <p role="status">Loading history…</p>}
    {open && history.isError && <p role="alert">Could not load history.</p>}
    {open && history.data && <ul className="space-y-1 text-sm text-muted-foreground">
      {history.data.map((entry, index) => <li key={index}>
        {entry.action} · {entry.actor?.name ?? entry.actor?.initial ?? "Anonymous"} · {entry.at}
        {typeof entry.detail.key === "string" && ` · ${entry.detail.key} ${entry.detail.mode ?? ""}`}
      </li>)}
    </ul>}
  </div>;
}
