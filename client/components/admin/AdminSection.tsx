import { ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";

export function AdminSection({
  title,
  description,
  children,
  initiallyOpen = false,
}: {
  title: string;
  description: string;
  children: ReactNode;
  initiallyOpen?: boolean;
}) {
  const [visited, setVisited] = useState(initiallyOpen);

  return (
    <details
      open={initiallyOpen}
      onToggle={(event) => {
        if (event.currentTarget.open) setVisited(true);
      }}
      className="group rounded-xl border border-border bg-card"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl p-4 focus-visible:outline-2 focus-visible:outline-ring sm:p-5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-display text-lg font-semibold">
            {title}
          </span>
          <span className="mt-1 block text-sm text-muted-foreground">
            {description}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      {visited && (
        <div className="space-y-4 border-t border-border p-4 sm:p-5">
          {children}
        </div>
      )}
    </details>
  );
}
