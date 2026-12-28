import type { RequestHandler } from "express";
import { z } from "zod";
import { comparisonApplySchema } from "../../shared/setlist-comparison-request";
import { verifyRequestUser } from "../auth/verify-user";
import { sendQueueAuthFailure, sendQueueRouteError } from "../analysis/queue-route-error";
import { SetlistQueueAccessError, type SetlistQueueRepository } from "../analysis/setlist-queue-repository";

export function comparisonApplyHandler(repository: Pick<SetlistQueueRepository, "apply">): RequestHandler {
  return async (req, res) => {
    const item = z.string().uuid().safeParse(req.params.item);
    const input = comparisonApplySchema.safeParse(req.body);
    if (!item.success || !input.success) {
      res.status(400).json({ error: { code: "INVALID_SOURCE", message: "Invalid review choices." } });
      return;
    }
    try {
      const auth = await verifyRequestUser(req);
      if (auth.status !== "authenticated") {
        sendQueueAuthFailure(res, auth.status === "unavailable", "Sign in to edit this setlist.");
        return;
      }
      res.json(await repository.apply(auth.user.id, item.data, input.data));
    } catch (error) {
      if (error instanceof SetlistQueueAccessError) {
        res.status(403).json({ error: { code: "AUTH_FORBIDDEN", message: "Setlist access changed." } });
        return;
      }
      sendQueueRouteError(res, error);
    }
  };
}
