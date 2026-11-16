import { Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface InlineAlertProps {
  tone?: "info" | "warning";
  children: ReactNode;
}

export function InlineAlert({ tone = "info", children }: InlineAlertProps) {
  const Icon = tone === "warning" ? TriangleAlert : Info;

  return (
    <div
      role="note"
      className={cn(
        "flex gap-3 rounded-lg border px-4 py-3 text-sm leading-relaxed",
        tone === "warning"
          ? "border-warning/30 bg-warning/10 text-foreground"
          : "border-border bg-card text-muted-foreground",
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn(
          "mt-0.5 size-4 shrink-0",
          tone === "warning" ? "text-warning" : "text-primary",
        )}
      />
      <div>{children}</div>
    </div>
  );
}
