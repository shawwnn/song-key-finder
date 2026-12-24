import { Checkbox } from "@/components/ui/checkbox";
import { COMMUNITY_NOTES } from "@/lib/community-types";

const aliases: Record<string, string> = { Db: "C#", Eb: "D#", Gb: "F#", Ab: "G#", Bb: "A#" };
export type KeyDraft = { key: string; minor: boolean };
export function keyDraft(key: string, mode: string): KeyDraft {
  return { key: aliases[key] ?? key, minor: mode === "Minor" };
}

export function CommunityKeyPicker({ value, onChange, title }: {
  value: KeyDraft; onChange: (value: KeyDraft) => void; title: string;
}) {
  return <div className="flex flex-wrap items-center gap-2">
    <select aria-label={`Key for ${title}`} value={value.key}
      onChange={(event) => onChange({ ...value, key: event.target.value })}
      className="min-h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-primary">
      {COMMUNITY_NOTES.map((note) => <option key={note} value={note}>{note}</option>)}
    </select>
    {!value.minor && <span className="text-sm text-muted-foreground">Major</span>}
    <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm">
      <Checkbox checked={value.minor} onCheckedChange={(checked) => onChange({ ...value, minor: checked === true })} />
      Minor
    </label>
  </div>;
}
