import { useState } from "react";
import { CorrectionForm } from "@/pages/WeeklySetlist";

export function SongConflictCorrection({
  id,
  refresh,
}: {
  id: string;
  refresh: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className="rounded-md border border-border p-3"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="cursor-pointer text-sm">Correct service {id}</summary>
      {open && <CorrectionForm setlistId={id} onApplied={refresh} />}
    </details>
  );
}
