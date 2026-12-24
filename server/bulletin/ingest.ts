import { createHash, timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";
import { z } from "zod";
import { bulletinChangeSchema } from "../../shared/bulletin";
import { insertBulletinChange } from "./store";

const inputSchema = z.object({
  change: bulletinChangeSchema,
  commit: z.string().regex(/^[0-9a-f]{40}$/),
}).strict();

function matchesToken(authorization: string | undefined, token: string) {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(authorization ?? ""), hash(`Bearer ${token}`));
}

export function createBulletinIngest(
  insert = insertBulletinChange,
  getToken = () => process.env.BULLETIN_INGEST_TOKEN,
): RequestHandler {
  return async (req, res) => {
    const token = getToken();
    if (!token || token.length < 32) return res.status(503).json({ error: "BULLETIN_UNAVAILABLE" });
    if (!matchesToken(req.header("authorization"), token)) return res.status(401).json({ error: "UNAUTHORIZED" });
    const input = inputSchema.safeParse(req.body);
    if (!input.success) return res.status(400).json({ error: "INVALID_BULLETIN" });
    try {
      await insert(input.data.change, input.data.commit);
      return res.status(200).json({ accepted: true });
    } catch {
      return res.status(503).json({ error: "BULLETIN_UNAVAILABLE" });
    }
  };
}
