import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import RepertoireForm from "@/components/weekly-setlist/RepertoireForm";
import { RosterForm } from "@/components/weekly-setlist/RosterForm";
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
}: {
  setlist: WeeklySetlist;
}) {
  if (!setlist.id || !setlist.teamId) return null;
  return (
    <div className="space-y-4">
      <Tool id="team-members" title="Team members">
        <RosterForm teamId={setlist.teamId} setlistId={setlist.id} />
      </Tool>
      <Tool id="leader-assignments" title="Leader assignments">
        <Link
          className="mt-3 block text-primary underline"
          to="/weekly-setlist"
        >
          Edit leaders on the weekly setlist
        </Link>
      </Tool>
      <Tool id="repertoire" title="Repertoire">
        <RepertoireForm teamId={setlist.teamId} />
      </Tool>
      <Tool id="corrections" title="Corrections">
        <Link
          className="mt-3 block text-primary underline"
          to="/weekly-setlist/history"
        >
          View weeks and edit history
        </Link>
      </Tool>
    </div>
  );
}
