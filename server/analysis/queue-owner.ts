import { createHash, randomBytes } from "node:crypto";
import type { Request } from "express";
import { verifyRequestUser } from "../auth/verify-user";
import type { QueueOwner } from "./queue-repository";

type OwnerResolution =
  | { status: "ready"; owner: QueueOwner; guestToken?: string }
  | { status: "unauthorized" }
  | { status: "unavailable" };

export function hashGuestToken(token: string | undefined): string | null {
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  return createHash("sha256").update(token).digest("hex");
}

export async function resolveQueueOwner(
  req: Request,
  createGuest: boolean,
  verify = verifyRequestUser,
): Promise<OwnerResolution> {
  const auth = await verify(req);
  if (auth.status === "unavailable") return { status: "unavailable" };
  if (auth.status !== "anonymous" && auth.status !== "authenticated") return { status: "unauthorized" };
  if (auth.status === "authenticated") return { status: "ready", owner: { userId: auth.user.id } };

  const supplied = req.header("x-analysis-guest");
  if (supplied && !/^[A-Za-z0-9_-]{43}$/.test(supplied)) return { status: "unauthorized" };
  if (!supplied && !createGuest) return { status: "unauthorized" };

  const token = supplied ?? randomBytes(32).toString("base64url");
  const guestHash = hashGuestToken(token)!;
  return {
    status: "ready",
    owner: { guestHash },
    guestToken: supplied ? undefined : token,
  };
}
