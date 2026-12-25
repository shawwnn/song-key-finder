import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  listWeeklySetlistCorrectionMembers,
  saveWeeklySetlistRosterMember,
} from "@/lib/weekly-setlist-repository";

export function RosterForm({
  teamId,
  setlistId,
}: {
  teamId: string;
  setlistId: string;
}) {
  const [members, setMembers] = useState<{ id: string; name: string }[]>([]);
  const [status, setStatus] = useState("");
  useEffect(
    () => void listWeeklySetlistCorrectionMembers(setlistId).then(setMembers),
    [setlistId],
  );
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const memberId = String(data.get("memberId") ?? "").trim() || undefined;
      await saveWeeklySetlistRosterMember({
        teamId,
        memberId,
        displayName: String(data.get("displayName") ?? "").trim(),
        authEmail: String(data.get("authEmail") ?? "").trim() || undefined,
      });
      setStatus("Roster saved.");
      void listWeeklySetlistCorrectionMembers(setlistId).then(setMembers);
    } catch {
      setStatus("Could not save roster.");
    }
  }
  // prettier-ignore
  return (<form className="mt-6 space-y-3 border-t pt-4" onSubmit={submit}>
    <h2 className="font-semibold">Manage roster</h2>
    <select name="memberId" aria-label="Existing roster member" defaultValue="">
      <option value="">New member</option>
      {members.map((member) => (
        <option key={member.id} value={member.id}>{member.name}</option>
      ))}
    </select>
    <Input name="displayName" aria-label="Roster name" placeholder="True name" required />
    <Input name="authEmail" aria-label="Approved account email" placeholder="Optional approved account email" />
    <Button type="submit">Save roster member</Button>
    <p role="status" className="text-sm text-muted-foreground">{status}</p>
  </form>);
}
