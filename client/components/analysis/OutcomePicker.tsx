import { MOCK_SCENARIOS, type MockScenario } from "@/lib/mock-analysis";
import { cn } from "@/lib/utils";

interface OutcomePickerProps {
  value: MockScenario;
  onChange: (value: MockScenario) => void;
  disabled?: boolean;
}

export function OutcomePicker({
  value,
  onChange,
  disabled,
}: OutcomePickerProps) {
  return (
    <fieldset disabled={disabled} className="space-y-3">
      <legend className="text-sm font-medium text-foreground">
        Prototype outcome{" "}
        <span className="text-muted-foreground">(mock only)</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {MOCK_SCENARIOS.map((scenario) => {
          const selected = scenario.value === value;
          return (
            <button
              key={scenario.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(scenario.value)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
                selected
                  ? "border-primary/60 bg-primary/10 text-foreground"
                  : "border-border text-muted-foreground hover:border-muted-foreground/50 hover:text-foreground",
              )}
            >
              {scenario.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
