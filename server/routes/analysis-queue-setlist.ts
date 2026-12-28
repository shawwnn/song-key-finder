import { sendQueueAuthFailure, sendQueueRouteError } from "../analysis/queue-route-error";
import type { RequestHandler, Response } from "express";
import { z } from "zod";
import { queueRequestSchema } from "../../shared/analysis-queue-request";
import { verifyRequestUser } from "../auth/verify-user";
import { presentSetlistComparison } from "../analysis/setlist-comparison-presenter";
import { SetlistQueueAccessError, type SetlistQueueRepository } from "../analysis/setlist-queue-repository";
import type { QueueProcessor } from "../analysis/queue-processor";

function fail(res: Response, status: number, code: string, message: string) {
  res.status(status).json({ error: { code, message } });
}

export function setlistQueueHandler(
  repository: Pick<SetlistQueueRepository, "enqueue" | "read">,
  processor: Pick<QueueProcessor, "kick">,
): RequestHandler {
  return async (req, res) => {
    const item = z.string().uuid().safeParse(req.params.item);
    const input = queueRequestSchema.safeParse(req.body);
    if (!item.success || (req.method === "POST" && !input.success)) {
      return fail(res, 400, "INVALID_SOURCE", "Invalid song or YouTube link.");
    }
    try {
      const auth = await verifyRequestUser(req);
      if (auth.status !== "authenticated") return sendQueueAuthFailure(res, auth.status === "unavailable", "Sign in to edit this setlist.");
      if (req.method === "GET") {
        const row = await repository.read(auth.user.id, item.data);
        const comparison = row ? presentSetlistComparison(row) : null;
        res.json({ entry: comparison?.entry ?? null, comparison });
      } else if (input.success) {
        const entryId = await repository.enqueue(auth.user.id, item.data, input.data.url);
        if (!entryId) return fail(res, 409, "QUEUE_BUSY", "We’re analyzing other songs right now. Try again later.");
        processor.kick();
        res.status(202).json({ entryId });
      }
    } catch (error) {
      if (error instanceof SetlistQueueAccessError) {
        const forbidden = error.code === "FORBIDDEN";
        return fail(res, forbidden ? 403 : 409, forbidden ? "AUTH_FORBIDDEN" : "INVALID_SOURCE",
          "Setlist access or song changed.");
      }
      sendQueueRouteError(res, error);
    }
  };
}
