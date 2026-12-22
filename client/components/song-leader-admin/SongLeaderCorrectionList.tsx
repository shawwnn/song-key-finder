import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { readAdminSongLeaderSlots } from "@/lib/admin-song-leaders";
import { SongLeaderCorrectionRow } from "./SongLeaderCorrectionRow";

export function SongLeaderCorrectionList() {
  const [offset, setOffset] = useState(0);
  const slots = useQuery({
    queryKey: ["admin-song-leaders", offset],
    queryFn: () => readAdminSongLeaderSlots(offset),
  });
  return (
    <div className="space-y-3">
      {slots.isLoading && <p role="status">Loading past assignments…</p>}
      {slots.isError && <p role="alert">Could not load past assignments.</p>}
      {slots.data?.length === 0 && <p>No past assignments found.</p>}
      {slots.data?.map((slot) => (
        <SongLeaderCorrectionRow
          key={slot.item_id}
          slot={slot}
          refresh={() => void slots.refetch()}
        />
      ))}
      <div className="flex gap-2">
        <Button
          variant="outline"
          disabled={!offset}
          onClick={() => setOffset(Math.max(0, offset - 50))}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          disabled={(slots.data?.length ?? 0) < 50}
          onClick={() => setOffset(offset + 50)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
