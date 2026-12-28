import { sendQueueAuthFailure, sendQueueRouteError } from "../analysis/queue-route-error";
import type { RequestHandler } from "express";
import { ANALYSIS_QUEUE_CAPACITY, type QueueActivityResponse } from "../../shared/analysis-queue-response";
import { resolveQueueOwner } from "../analysis/queue-owner";
import { presentQueueEntry } from "../analysis/queue-presenter";
import type { QueueRepository } from "../analysis/queue-repository";

export function queueListHandler(repository: Pick<QueueRepository, "list" | "occupied">): RequestHandler {
  return async (req, res) => {
    const offset = Number(req.query.offset ?? 0);
    if (!Number.isSafeInteger(offset) || offset < 0 || offset > 1_000_000) {
      res.status(400).json({ error: { code: "INVALID_SOURCE", message: "Invalid page." } });
      return;
    }
    try {
      const access = await resolveQueueOwner(req, false);
      if (access.status !== "ready") {
        sendQueueAuthFailure(res, access.status === "unavailable", "Queue access is unavailable.");
        return;
      }
      const [page, occupied] = await Promise.all([repository.list(access.owner, offset), repository.occupied()]);
      const response: QueueActivityResponse = {
        entries: page.entries.map(presentQueueEntry),
        occupied,
        capacity: ANALYSIS_QUEUE_CAPACITY,
        nextOffset: page.nextOffset,
      };
      res.json(response);
    } catch (error) {
      sendQueueRouteError(res, error);
    }
  };
}
