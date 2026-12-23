import type { RequestHandler } from "express";
import { queueRequestSchema } from "../../shared/analysis-queue-request";
import { resolveQueueOwner } from "../analysis/queue-owner";
import type { QueueProcessor } from "../analysis/queue-processor";
import type { QueueRepository } from "../analysis/queue-repository";

export function queueSubmitHandler(
  repository: Pick<QueueRepository, "enqueue">,
  processor: Pick<QueueProcessor, "kick">,
): RequestHandler {
  return async (req, res) => {
    const parsed = queueRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: { code: "INVALID_SOURCE", message: "Enter a valid YouTube video link." } });
      return;
    }
    try {
      const access = await resolveQueueOwner(req, true);
      if (access.status !== "ready") {
        res.status(401).json({ error: { code: "AUTH_UNAUTHORIZED", message: "Sign in again to continue." } });
        return;
      }
      const entryId = await repository.enqueue(access.owner, parsed.data.url);
      if (!entryId) {
        res.status(409).json({
          error: {
            code: "QUEUE_BUSY",
            message: "We’re analyzing other songs right now. Try again in a little while.",
          },
        });
        return;
      }
      processor.kick();
      res.status(202).json({ entryId, guestToken: access.guestToken });
    } catch {
      res.status(503).json({ error: { code: "PROVIDER_UNAVAILABLE", message: "Analysis is unavailable right now." } });
    }
  };
}
