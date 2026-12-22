import { z } from "zod";

const slot = z.object({ id: z.string().uuid(), versionId: z.string().uuid().nullable() }).strict().nullable();
const order = z.array(slot).length(2);

export function parseSharedSlotOrder(value: string | null) {
  if (!value) return null;
  try {
    const parsed = order.safeParse(JSON.parse(value));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
