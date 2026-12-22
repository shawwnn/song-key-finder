import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AdminSongLeaderSlot } from "@/lib/admin-song-leaders";
import { useAdminSongLeaderCorrection } from "@/lib/use-admin-song-leader-correction";

export function SongLeaderCorrectionForm({
  slot,
  onSaved,
}: {
  slot: AdminSongLeaderSlot;
  onSaved: () => void;
}) {
  const form = useAdminSongLeaderCorrection(slot, onSaved);
  return (
    <div className="space-y-3">
      <label className="block text-sm">
        Song Leader
        <select
          className="block w-full rounded border bg-background p-2"
          value={form.leader}
          disabled={!form.loaded || form.busy}
          onChange={(event) => form.setLeader(event.target.value)}
        >
          <option value="">No leader</option>
          {form.members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
      </label>
      <Input
        aria-label="Correction note"
        placeholder="Optional correction note"
        maxLength={500}
        value={form.note}
        onChange={(event) => form.setNote(event.target.value)}
      />
      <Button
        disabled={!form.loaded || form.busy}
        onClick={() => void form.save()}
      >
        Save correction
      </Button>
      {form.error && <p role="alert">{form.error}</p>}
    </div>
  );
}
