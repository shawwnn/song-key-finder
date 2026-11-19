import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";

interface ErrorStateProps {
  title: string;
  description: string;
  code?: string;
  children?: ReactNode;
}

export function ErrorState({ title, description, code, children }: ErrorStateProps) {
  return (
    <section
      role="alert"
      className="flex flex-col gap-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 sm:p-8"
    >
      <div className="flex gap-4">
        <CircleAlert
          aria-hidden="true"
          className="mt-0.5 size-5 shrink-0 text-destructive"
        />
        <div className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-foreground">
            {title}
          </h2>
          <p className="text-muted-foreground">{description}</p>
          {code && <p className="font-mono text-xs text-muted-foreground/70">Error code: {code}</p>}
        </div>
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </section>
  );
}
