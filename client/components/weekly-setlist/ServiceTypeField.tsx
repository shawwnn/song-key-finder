import { useId } from "react";
import { Input } from "@/components/ui/input";
import { SERVICE_TYPES, type ServiceType } from "@/lib/service-type";

export function ServiceTypeField({
  value,
  customLabel,
  onChange,
  onCustomLabelChange,
}: {
  value: ServiceType;
  customLabel: string;
  onChange: (value: ServiceType) => void;
  onCustomLabelChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="space-y-2">
      <label htmlFor={id}>Service type</label>
      <select
        id={id}
        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring"
        value={value}
        onChange={(event) => onChange(event.target.value as ServiceType)}
      >
        {SERVICE_TYPES.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {value === "others" && (
        <>
          <label htmlFor={`${id}-custom`}>Custom service label</label>
          <Input
            id={`${id}-custom`}
            required
            maxLength={100}
            value={customLabel}
            onChange={(event) => onCustomLabelChange(event.target.value)}
          />
        </>
      )}
    </div>
  );
}
