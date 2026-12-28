import { sendQueueAuthFailure, sendQueueRouteError } from "../analysis/queue-route-error";
import type { RequestHandler } from "express";
import { verifyRequestUser } from "../auth/verify-user";
import { hashGuestToken } from "../analysis/queue-owner";
import type { QueueRepository } from "../analysis/queue-repository";

export function queueTransferHandler(repository: Pick<QueueRepository, "transferGuest">): RequestHandler {
  return async (req, res) => {
    if (req.body?.consent !== true) {
      res.status(400).json({ error: { code: "CONSENT_REQUIRED", message: "Confirm the transfer first." } });
      return;
    }
    try {
      const auth = await verifyRequestUser(req);
      const hash = hashGuestToken(req.header("x-analysis-guest"));
      if (auth.status !== "authenticated" || !hash) {
        sendQueueAuthFailure(res, auth.status === "unavailable", "Queue access is unavailable.");
        return;
      }
      res.json({ transferred: await repository.transferGuest(hash, auth.user.id) });
    } catch (error) {
      sendQueueRouteError(res, error);
    }
  };
}
