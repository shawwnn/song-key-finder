export const SERVICE_TYPES = [
  { value: "sunday_celebration", label: "Sunday celebration" },
  { value: "devotional", label: "Devotional" },
  { value: "midweek_service", label: "Midweek service" },
  { value: "church_anniversary", label: "Church anniversary" },
  { value: "gimik_anniversary", label: "GIMIK anniversary" },
  { value: "convention", label: "Convention" },
  { value: "thanksgiving", label: "Thanksgiving" },
  { value: "declaration_night", label: "Declaration night" },
  { value: "others", label: "Others" },
] as const;

export type ServiceType = (typeof SERVICE_TYPES)[number]["value"];
export const DEFAULT_SERVICE_TYPE: ServiceType = "sunday_celebration";

export function serviceTypeLabel(
  type: ServiceType = DEFAULT_SERVICE_TYPE,
  customLabel?: string | null,
): string {
  if (type === "others") return customLabel?.trim() || "Others";
  return (
    SERVICE_TYPES.find((option) => option.value === type)?.label ??
    "Sunday celebration"
  );
}
