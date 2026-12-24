import { Input } from "@/components/ui/input";
import type { ReactNode } from "react";

export type SelectionFields = { key: string; url: string; artist: string };

export function SongSelectionFields({
  fields,
  onChange,
  smartFill,
  title,
}: {
  fields: SelectionFields;
  onChange: (field: keyof SelectionFields, value: string) => void;
  smartFill?: ReactNode;
  title?: ReactNode;
}) {
  function fieldInput(
    field: keyof SelectionFields,
    label: string,
    maxLength: number,
    className?: string,
  ) {
    return (
      <label key={field} className="block space-y-1 text-sm">
        <span>{label}</span>
        <Input className={className} value={fields[field]} maxLength={maxLength}
          onChange={(event) => onChange(field, event.target.value)} />
      </label>
    );
  }
  return (
    <div className="space-y-3">
      {fieldInput("url", "YouTube link (optional)", 2048, "min-h-14 text-base")}
      {smartFill}
      {title}
      {fieldInput("artist", "Artist / channel (optional)", 200)}
      {fieldInput("key", "Key (optional)", 12)}
    </div>
  );
}
