import { Button } from "@/components/ui/button";

export function CommunityReviewerList({ reviewers, busy, onSet }: {
  reviewers: { email: string; active: boolean; claimed: boolean }[];
  busy: boolean; onSet: (email: string, active: boolean) => Promise<boolean>;
}) {
  if (!reviewers.length) return <p className="text-sm text-muted-foreground">No reviewers assigned.</p>;
  return <ul className="space-y-2">
    {reviewers.map((reviewer) => <li key={reviewer.email}
      className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-2">
      <span className="break-all text-sm">{reviewer.email} · {
        reviewer.active ? reviewer.claimed ? "Active" : "Invited" : "Revoked"}</span>
      <Button size="sm" variant="outline" disabled={busy} onClick={() => void onSet(reviewer.email, !reviewer.active)}>
        {reviewer.active ? "Revoke access" : "Restore access"}
      </Button>
    </li>)}
  </ul>;
}
