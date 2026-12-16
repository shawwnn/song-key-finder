const steps = ["Week", "Songs", "Details", "Share"] as const;

export default function SetlistProgress({
  saved,
  songCount,
  copied,
}: {
  saved: boolean;
  songCount: number;
  copied: boolean;
}) {
  const details = [
    saved ? "Saved" : "Start here",
    `${songCount}/4 added`,
    "Optional",
    copied ? "Copied" : "Ready when you are",
  ];
  return (
    <ol aria-label="Setlist progress" className="grid grid-cols-4 gap-2">
      {steps.map((step, index) => (
        <li key={step} className="min-w-0">
          <p className="truncate text-xs font-semibold text-primary">
            {index + 1}. {step}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {details[index]}
          </p>
        </li>
      ))}
    </ol>
  );
}
