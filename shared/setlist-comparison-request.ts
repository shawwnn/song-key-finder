import { z } from "zod";

const snapshotSchema = z.object({
  itemId: z.string().uuid(),
  setlistId: z.string().uuid(),
  section: z.enum(["praise", "worship"]),
  position: z.union([z.literal(1), z.literal(2)]),
  songId: z.string().uuid(),
  versionId: z.string().uuid().nullable(),
  title: z.string().max(500),
  key: z.string().max(12).nullable(),
  url: z.string().max(2048).nullable(),
});

export const comparisonApplySchema = z.object({
  entryId: z.string().uuid(),
  expected: snapshotSchema,
  key: z.string().regex(/^[A-G](#|b)? (Major|Minor)$/),
  confirmed: z.boolean().default(false),
});

export type ComparisonApplyRequest = z.infer<typeof comparisonApplySchema>;
export type ComparisonApplyResult =
  | { status: "saved" | "unchanged" | "conflict" }
  | { status: "confirmation_required"; count: number; field: string };
