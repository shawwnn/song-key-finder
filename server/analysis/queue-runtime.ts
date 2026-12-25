import type { AnalysisProvider } from "../providers/types";
import { queueTransferHandler } from "../routes/analysis-queue-transfer";
import { queueListHandler } from "../routes/analysis-queue-list";
import { comparisonApplyHandler } from "../routes/analysis-queue-comparison-apply";
import { setlistQueueHandler } from "../routes/analysis-queue-setlist";
import { SetlistQueueRepository } from "./setlist-queue-repository";
import { queueSubmitHandler } from "../routes/analysis-queue-submit";
import { createQueueDatabase } from "./queue-database";
import { QueueProcessor } from "./queue-processor";
import { createQueueRateLimit } from "./queue-rate-limit";
import { QueueRepository } from "./queue-repository";

export function createQueueRuntime(provider: AnalysisProvider) {
  const db = createQueueDatabase();
  const repository = new QueueRepository(db);
  const processor = new QueueProcessor(repository, provider);
  const setlistRepository = new SetlistQueueRepository(db);
  return {
    processor,
    setlist: setlistQueueHandler(setlistRepository, processor),
    applyComparison: comparisonApplyHandler(setlistRepository),
    submit: queueSubmitHandler(repository, processor),
    list: queueListHandler(repository),
    transfer: queueTransferHandler(repository),
    rateLimit: createQueueRateLimit(),
  };
}
