import type { AnalysisProvider } from "../providers/types";
import { logQueueDiagnostic, logQueueError } from "./queue-diagnostics";
import { captureQueueMetadata } from "./queue-metadata";
import { pollQueueClaim } from "./queue-poll";
import { submitQueueClaim } from "./queue-submit";
import type { QueueRecord, QueueRepository } from "./queue-repository";

export class QueueProcessor {
  private timer: ReturnType<typeof setTimeout> | undefined;
  private running = false;
  private stopped = true;
  private lastPrunedAt = 0;
  private lastSampleAt = 0;
  constructor(
    private readonly repository: Pick<QueueRepository, "claim" | "update" | "prune" | "storeMetadata">,
    private readonly provider: AnalysisProvider,
  ) {}
  start(): void {
    if (!this.stopped) return;
    this.stopped = false;
    this.kick();
  }
  stop(): void {
    this.stopped = true;
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
  }
  kick(): void {
    if (this.stopped || this.running) return;
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
    void this.tick();
  }
  private async tick(): Promise<void> {
    this.running = true;
    let delay = 30_000;
    let stage: "claim" | "submit" | "poll" = "claim";
    let entry: QueueRecord | null = null;
    try {
      if (Date.now() - this.lastPrunedAt > 3_600_000) {
        this.lastPrunedAt = Date.now();
        try { await this.repository.prune(); } catch (error) { logQueueError("prune", error); }
      }
      entry = await this.repository.claim();
      if (entry && Date.now() - this.lastSampleAt >= 300_000) {
        this.lastSampleAt = Date.now();
        logQueueDiagnostic("claim", null, entry);
      }
      if (entry?.provider_job_id) {
        stage = "poll";
        await captureQueueMetadata(entry, this.repository);
        await pollQueueClaim(entry, this.repository, this.provider);
      } else if (entry) {
        stage = "submit";
        await submitQueueClaim(entry, this.repository, this.provider);
      }
      if (entry) delay = 1_000;
    } catch (error) {
      logQueueError(stage, error, entry ?? undefined);
      delay = 30_000;
    } finally {
      this.running = false;
      if (!this.stopped) {
        this.timer = setTimeout(() => this.kick(), delay);
        this.timer.unref?.();
      }
    }
  }
}
