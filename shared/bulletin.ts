import { z } from "zod";

export const bulletinChangeSchema = z.object({
  id: z.string().min(1).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  feature: z.string().min(1).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  kind: z.enum(["new", "improved", "removed"]),
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(280),
}).strict();

export type BulletinChange = z.infer<typeof bulletinChangeSchema>;
export type BulletinEntry = BulletinChange & {
  published_at: string | null;
  status: "draft" | "published" | "rejected" | "unpublished";
};
