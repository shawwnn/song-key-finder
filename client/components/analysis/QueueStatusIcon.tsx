import type { QueueEntryStatus } from "@shared/analysis-queue";
import { cn } from "@/lib/utils";

export function QueueStatusIcon({ status, className }: { status: QueueEntryStatus; className?: string }) {
  if (status === "queued" || status === "waiting_to_retry") {
    return (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={cn("size-5 text-muted-foreground", className)}>
        <path
          d="M2 16h5l3-6 4 13 4-10 3 3h3m3 0h2"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (status !== "processing") return null;
  return (
    <svg
      viewBox="0 0 32 32" fill="none" aria-hidden="true"
      className={cn("size-5 animate-spin text-primary motion-reduce:animate-none", className)}
    >
      <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="2" opacity=".4" />
      <circle cx="16" cy="16" r="4" stroke="currentColor" strokeWidth="2" />
      <path d="M6 12a11 11 0 0 1 10-7m10 15a11 11 0 0 1-10 7" stroke="currentColor" strokeWidth="2" />
      <circle cx="24" cy="8" r="2" fill="currentColor" />
    </svg>
  );
}
