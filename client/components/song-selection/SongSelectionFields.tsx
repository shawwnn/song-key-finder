import { Input } from "@/components/ui/input";

export type SelectionFields = { key: string; url: string; artist: string };

export function SongSelectionFields({
  fields,
  onChange,
}: {
  fields: SelectionFields;
  onChange: (field: keyof SelectionFields, value: string) => void;
}) {
  function fieldInput(field: keyof SelectionFields, label: string, maxLength: number) {
    return (
      <label key={field} className="block space-y-1 text-sm">
        <span>{label}</span>
        <Input value={fields[field]} maxLength={maxLength}
          onChange={(event) => onChange(field, event.target.value)} />
      </label>
    );
  }
  return (
    <div className="space-y-3">
      {fieldInput("key", "Key (optional)", 12)}
      {fieldInput("url", "YouTube link (optional)", 2048)}
      <details className="rounded-lg border p-3">
        <summary className="cursor-pointer text-sm">Additional song details</summary>
        <div className="mt-3">{fieldInput("artist", "Artist (optional)", 200)}</div>
      </details>
    </div>
  );
}
