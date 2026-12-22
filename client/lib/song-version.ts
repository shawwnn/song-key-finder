import { z } from "zod";
import { getSongVideoId } from "./song-identity";

const optionalText = (limit: number) =>
  z
    .string()
    .trim()
    .max(limit)
    .nullish()
    .transform((value) => value || null);

export const songVersionInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  key: optionalText(12),
  youtubeUrl: optionalText(2048).refine(
    (value) => !value || getSongVideoId(value) !== null,
  ),
  artist: optionalText(200),
});

export type SongVersionInput = z.output<typeof songVersionInputSchema>;
