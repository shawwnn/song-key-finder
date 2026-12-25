import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/auth/AuthProvider";
import { listCommunityReviewers, setCommunityReviewer } from "@/lib/community-admin";
import { CommunityReviewerForm } from "./CommunityReviewerForm";
import { CommunityReviewerList } from "./CommunityReviewerList";

export function AdminCommunityReviewers() {
  const { user } = useAuth();
  const client = useQueryClient();
  const key = ["community-verification", "reviewers", user?.id];
  const list = useQuery({ queryKey: key, queryFn: listCommunityReviewers, retry: false });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function update(email: string, active: boolean) {
    setBusy(true);
    setMessage("");
    try {
      await setCommunityReviewer(email, active);
      await client.invalidateQueries({ queryKey: ["community-verification"] });
      setMessage("Reviewer access updated.");
      return true;
    } catch {
      setMessage("Could not update reviewer access.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  return <section className="space-y-3 rounded-lg border border-border bg-card p-5">
    <h2 className="font-display text-xl font-semibold">Key reviewers</h2>
    <p className="text-sm text-muted-foreground">Revoking access removes active confirmations.</p>
    <CommunityReviewerForm busy={busy} onGrant={(email) => update(email, true)} />
    {list.isLoading && <p role="status">Loading reviewers…</p>}
    {list.isError && <p role="alert">Could not load reviewers.</p>}
    {list.data && <CommunityReviewerList reviewers={list.data} busy={busy} onSet={update} />}
    <p role="status" className="text-sm text-muted-foreground">{message}</p>
  </section>;
}
