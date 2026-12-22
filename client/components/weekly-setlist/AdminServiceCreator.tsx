import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ServiceTypeField } from "@/components/weekly-setlist/ServiceTypeField";
import { currentServiceWeek } from "@/lib/service-date";
import { DEFAULT_SERVICE_TYPE, type ServiceType } from "@/lib/service-type";
import {
  createServiceSetlist,
  listServiceTeams,
} from "@/lib/service-setlist-api";

export function AdminServiceCreator({
  onCreated,
  defaultDate,
}: {
  onCreated: (id: string, date: string) => void;
  defaultDate?: string;
}) {
  const [teams, setTeams] = useState<{ id: string; name: string }[]>([]);
  const [teamId, setTeamId] = useState("");
  const [date, setDate] = useState(
    () => defaultDate ?? currentServiceWeek().end,
  );
  useEffect(() => {
    if (defaultDate) setDate(defaultDate);
  }, [defaultDate]);
  const [type, setType] = useState<ServiceType>(DEFAULT_SERVICE_TYPE);
  const [customLabel, setCustomLabel] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    void listServiceTeams()
      .then((next) => {
        if (active) {
          setTeams(next);
          setTeamId(next[0]?.id ?? "");
        }
      })
      .catch(() => active && setStatus("Service teams could not be loaded."));
    return () => {
      active = false;
    };
  }, []);
  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
      <h2 className="text-lg font-semibold">Create service setlist</h2>
      <form
        className="space-y-3"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!teamId || !date || (type === "others" && !customLabel.trim()))
            return;
          setSaving(true);
          setStatus("");
          try {
            const id = await createServiceSetlist({
              teamId,
              date,
              type,
              customLabel,
            });
            setStatus("Service setlist created.");
            setType(DEFAULT_SERVICE_TYPE);
            setCustomLabel("");
            onCreated(id, date);
          } catch (error) {
            setStatus(
              error instanceof Error
                ? error.message
                : "Service setlist could not be created.",
            );
          } finally {
            setSaving(false);
          }
        }}
      >
        <label className="block" htmlFor="service-team">
          Team
        </label>
        <select
          id="service-team"
          required
          value={teamId}
          onChange={(event) => setTeamId(event.target.value)}
          className="h-10 w-full rounded-md border border-input bg-background px-3"
        >
          {!teams.length && <option value="">No teams available</option>}
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
        <label className="block" htmlFor="service-date">
          Service date
        </label>
        <Input
          id="service-date"
          type="date"
          required
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
        <ServiceTypeField
          value={type}
          customLabel={customLabel}
          onChange={setType}
          onCustomLabelChange={setCustomLabel}
        />
        <Button type="submit" disabled={saving || !teamId}>
          Create setlist
        </Button>
      </form>
      <p role="status" className="text-sm text-muted-foreground">
        {status}
      </p>
    </section>
  );
}
