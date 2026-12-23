import type { AnalysisProvider } from "../providers/types";
import { queueTransferHandler } from "../routes/analysis-queue-transfer";
import { queueListHandler } from "../routes/analysis-queue-list";
import { queueSubmitHandler } from "../routes/analysis-queue-submit";
import { createQueueDatabase } from "./queue-database";
import { QueueProcessor } from "./queue-processor";
import { createQueueRateLimit } from "./queue-rate-limit";
import { QueueRepository } from "./queue-repository";

export function createQueueRuntime(provider: AnalysisProvider) {
  const repository = new QueueRepository(createQueueDatabase());
  const processor = new QueueProcessor(repository, provider);
  return {
    processor,
    submit: queueSubmitHandler(repository, processor),
    list: queueListHandler(repository),
    transfer: queueTransferHandler(repository),
    rateLimit: createQueueRateLimit(),
  };
}
