import { Input } from "@/components/ui/input";

export type SelectionFields = { key: string; url: string; artist: string };

export function SongSelectionFields({
  fields,
  onChange,
}: {
  fields: SelectionFields;
  onChange: (field: keyof SelectionFields, value: string) => void;
}) {
  return (
    <div className="space-y-3">
      {(
        [
          ["key", "Key (optional)", 12],
          ["url", "YouTube link (optional)", 2048],
          ["artist", "Artist (optional)", 200],
        ] as const
      ).map(([field, label, maxLength]) => (
        <label key={field} className="block space-y-1 text-sm">
          <span>{label}</span>
          <Input
            value={fields[field]}
            maxLength={maxLength}
            onChange={(event) => onChange(field, event.target.value)}
          />
        </label>
      ))}
    </div>
  );
}
