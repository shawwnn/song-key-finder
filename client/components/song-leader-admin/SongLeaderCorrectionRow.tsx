import { useState } from "react";
import type { AdminSongLeaderSlot } from "@/lib/admin-song-leaders";
import { SongLeaderCorrectionForm } from "./SongLeaderCorrectionForm";

export function SongLeaderCorrectionRow({
  slot,
  refresh,
}: {
  slot: AdminSongLeaderSlot;
  refresh: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <details
      open={open}
      className="rounded-lg border border-border p-4"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="cursor-pointer">
        <strong>{slot.title}</strong> · {slot.service_date} · {slot.team}
      </summary>
      <p className="my-2 text-sm text-muted-foreground">
        {slot.section} {slot.slot_position} · {slot.leader_name ?? "Not recorded"}
      </p>
      {open && (
        <SongLeaderCorrectionForm
          slot={slot}
          onSaved={() => {
            setOpen(false);
            refresh();
          }}
        />
      )}
    </details>
  );
}
