import type { AnalysisProvider } from "../providers/types";
import { pollQueueClaim } from "./queue-poll";
import { submitQueueClaim } from "./queue-submit";
import type { QueueRepository } from "./queue-repository";

export class QueueProcessor {
  private timer: ReturnType<typeof setTimeout> | undefined;
  private running = false;
  private stopped = true;
  private lastPrunedAt = 0;
  constructor(
    private readonly repository: Pick<QueueRepository, "claim" | "update" | "prune">,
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
    try {
      if (Date.now() - this.lastPrunedAt > 3_600_000) {
        this.lastPrunedAt = Date.now();
        try { await this.repository.prune(); } catch { /* Retry cleanup next hour. */ }
      }
      const entry = await this.repository.claim();
      if (entry?.provider_job_id) await pollQueueClaim(entry, this.repository, this.provider);
      else if (entry) await submitQueueClaim(entry, this.repository, this.provider);
      if (entry) delay = 1_000;
    } catch {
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
