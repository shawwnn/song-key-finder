interface ProcessingIndicatorProps {
  title: string;
  description: string;
  sourceLabel?: string;
}

export function ProcessingIndicator({
  title,
  description,
  sourceLabel,
}: ProcessingIndicatorProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-card px-6 py-10 text-center"
    >
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="size-14 motion-safe:animate-spin"
      >
        <circle
          cx="32"
          cy="32"
          r="27"
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth="5"
        />
        <circle
          cx="32"
          cy="32"
          r="27"
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="48 170"
        />
      </svg>
      <div className="space-y-1.5">
        <p className="font-display text-xl font-semibold text-foreground">
          {title}
        </p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {sourceLabel && (
        <p className="rounded-md border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground">
          {sourceLabel}
        </p>
      )}
    </div>
  );
}
