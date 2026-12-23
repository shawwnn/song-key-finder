import { z } from "zod";
import { validateSongUrl } from "../../shared/validate-song-url";

const id = z.string().uuid();
const source = z.enum(["suggested", "manual"]);
const selection = z.object({
  title: z.string().trim().min(1).max(200),
  songId: id.optional(),
  versionId: id.optional(),
  key: z.string().trim().min(1).max(12).optional(),
  youtubeUrl: z.string().max(2048).refine((url) => url.startsWith("https://")
    && validateSongUrl(url).status === "valid").optional(),
  artist: z.string().trim().min(1).max(200).optional(),
  createNew: z.boolean().optional(),
  titleSpellingOverride: z.boolean().optional(),
}).strict().refine((s) => !(s.songId && s.createNew)
  && (!s.versionId || (!!s.songId && !s.key && !s.youtubeUrl && !s.artist)));

export const songToolWriteSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("remove"), item: id, version: id.nullable(), confirmed: z.boolean(),
  }).strict(),
  z.object({
    action: z.literal("save"), section: z.enum(["praise", "worship"]), position: z.union([z.literal(1), z.literal(2)]),
    selection, expectedItem: id.nullable(), expectedVersion: id.nullable(),
    source: source.nullable(), leader: id.nullable(), confirmed: z.boolean(),
  }).strict(),
  z.object({
    action: z.literal("leader"), item: id, source, leader: id.nullable(),
    expectedSource: source.nullable(), expectedLeader: id.nullable(), confirmed: z.boolean(),
  }).strict(),
]).refine((input) => input.action === "remove" || input.source === "manual" || input.leader === null);
