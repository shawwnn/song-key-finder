import type { ReactNode } from "react";

import RepertoireForm from "@/components/weekly-setlist/RepertoireForm";
import {
  CorrectionForm,
  LeaderAssignmentForm,
  RosterForm,
} from "@/pages/WeeklySetlist";
import type { WeeklySetlist } from "@/lib/weekly-setlist";

function Tool({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <details id={id} className="rounded-2xl border border-border bg-card p-5">
      <summary className="cursor-pointer font-semibold">{title}</summary>
      {children}
    </details>
  );
}

export default function AdminSetlistTools({
  setlist,
  onRefresh,
}: {
  setlist: WeeklySetlist;
  onRefresh: () => void;
}) {
  if (!setlist.id || !setlist.teamId) return null;
  return (
    <div className="space-y-4">
      <Tool id="team-members" title="Team members">
        <RosterForm teamId={setlist.teamId} setlistId={setlist.id} />
      </Tool>
      <Tool id="leader-assignments" title="Leader assignments">
        <LeaderAssignmentForm
          setlistId={setlist.id}
          currentPraise={setlist.praise.leader?.id}
          currentWorship={setlist.worship.leader?.id}
          onAssigned={onRefresh}
        />
      </Tool>
      <Tool id="repertoire" title="Repertoire">
        <RepertoireForm teamId={setlist.teamId} />
      </Tool>
      <Tool id="corrections" title="Corrections">
        <CorrectionForm setlistId={setlist.id} onApplied={onRefresh} />
      </Tool>
    </div>
  );
}
