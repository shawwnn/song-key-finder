import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

export function AdminSection({
  title,
  description,
  children,
  id,
  initiallyOpen = false,
}: {
  title: string;
  description: string;
  children: ReactNode;
  id?: string;
  initiallyOpen?: boolean;
}) {
  const { hash, key } = useLocation();
  const targeted = Boolean(id && hash === `#${id}`);
  const [open, setOpen] = useState(initiallyOpen || targeted);
  const [visited, setVisited] = useState(initiallyOpen || targeted);
  const element = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (!targeted) return;
    setOpen(true);
    setVisited(true);
    element.current?.scrollIntoView({ block: "start" });
  }, [targeted, key]);

  return (
    <details
      id={id}
      ref={element}
      open={open}
      onToggle={(event) => {
        const next = event.currentTarget.open;
        setOpen(next);
        if (next) setVisited(true);
      }}
      className="group scroll-mt-20 rounded-xl border border-border bg-card"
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
