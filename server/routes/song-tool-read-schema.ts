import { z } from "zod";

const id = z.string().uuid();
const text = z.string().trim().min(1);
export const songToolReadSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("search"), query: text.max(200) }).strict(),
  z.object({ action: z.literal("preview"), songs: z.array(id).max(50) }).strict(),
  z.object({ action: z.literal("history"), song: id, offset: z.number().int().min(0).max(1_000_000) }).strict(),
  z.object({
    action: z.literal("match"), title: text.max(200), key: text.max(12), url: text.max(2048),
  }).strict(),
  z.object({ action: z.literal("leaders") }).strict(),
]);
