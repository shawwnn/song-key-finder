import type { QueueEntry } from "@shared/analysis-queue";
import { savedSongInputSchema } from "@/lib/saved-song";
import { SaveAnalysisResult } from "./SaveAnalysisResult";

export function QueueResultCard({ entry }: { entry: Extract<QueueEntry, { status: "complete" }> }) {
  const parsed = savedSongInputSchema.safeParse({
    songTitle: "Result",
    keyTonic: entry.key.tonic,
    mode: entry.key.mode,
    sourceUrl: entry.url,
  });
  return (
    <div className="space-y-2">
      <p className="font-semibold text-primary">{entry.key.tonic} {entry.key.mode}</p>
      {entry.key.confidence !== undefined && (
        <p className="text-xs text-muted-foreground">Estimated confidence: {Math.round(entry.key.confidence * 100)}%</p>
      )}
      {entry.alternatives?.length ? (
        <p className="text-xs text-muted-foreground">
          Alternatives · {entry.alternatives.map((key) => `${key.tonic} ${key.mode}`).join(", ")}
        </p>
      ) : null}
      {parsed.success && (
        <SaveAnalysisResult song={{
          keyTonic: parsed.data.keyTonic, mode: parsed.data.mode, sourceUrl: parsed.data.sourceUrl,
        }} />
      )}
    </div>
  );
}
