import type { ReactNode } from "react";

import { formatMusicalKey } from "@/components/analysis/KeyResult";
import type { MusicalKey } from "@/lib/mock-analysis";

interface UncertainResultProps {
  title: string;
  description: string;
  candidates: MusicalKey[];
  children?: ReactNode;
}

export function UncertainResult({
  title,
  description,
  candidates,
  children,
}: UncertainResultProps) {
  return (
    <section className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-6 sm:p-8">
      <div className="space-y-2">
        <h2 className="font-display text-2xl font-semibold text-foreground">
          {title}
        </h2>
        <p className="text-muted-foreground">{description}</p>
      </div>
      <div className="space-y-3">
        <p className="text-sm font-medium text-foreground">
          Closest candidates
        </p>
        <ul className="flex flex-wrap gap-2">
          {candidates.map((candidate) => (
            <li
              key={formatMusicalKey(candidate)}
              className="rounded-md border border-border bg-background px-3 py-1.5 font-display text-base text-foreground"
            >
              {formatMusicalKey(candidate)}
            </li>
          ))}
        </ul>
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </section>
  );
}
