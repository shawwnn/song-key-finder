import { z } from "zod";

import { validateSongUrl } from "@/lib/validate-song-url";

export const KEY_TONICS = [
  "C",
  "C#",
  "Db",
  "D",
  "D#",
  "Eb",
  "E",
  "F",
  "F#",
  "Gb",
  "G",
  "G#",
  "Ab",
  "A",
  "A#",
  "Bb",
  "B",
] as const;

export const KEY_MODES = ["Major", "Minor"] as const;

export type KeyTonic = (typeof KEY_TONICS)[number];
export type KeyMode = (typeof KEY_MODES)[number];

export function normalizeYouTubeReference(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") throw new Error("Enter a valid YouTube video URL.");

  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > 2048) throw new Error("The YouTube URL is too long.");

  const normalized = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let url: URL;
  try {
    url = new URL(normalized);
  } catch {
    throw new Error("Enter a valid YouTube video URL.");
  }

  if (url.protocol !== "https:" || validateSongUrl(normalized).status !== "valid") {
    throw new Error("Enter a valid HTTPS YouTube video URL.");
  }

  return url.toString();
}

const rawSavedSongInputSchema = z.object({
  songTitle: z.string().trim().min(1, "Enter a song title.").max(200, "Keep the title under 200 characters."),
  artist: z
    .string()
    .trim()
    .max(200, "Keep the artist under 200 characters.")
    .nullish()
    .transform((value) => value || null),
  keyTonic: z.enum(KEY_TONICS, { error: "Choose a valid musical key." }),
  mode: z.enum(KEY_MODES, { error: "Choose Major or Minor." }),
  sourceUrl: z.unknown().optional(),
  titleSpellingOverride: z.boolean().optional(),
});

export const savedSongInputSchema = rawSavedSongInputSchema
  .superRefine((value, context) => {
    try {
      normalizeYouTubeReference(value.sourceUrl);
    } catch (error) {
      context.addIssue({
        code: "custom",
        path: ["sourceUrl"],
        message: error instanceof Error ? error.message : "Enter a valid YouTube video URL.",
      });
    }
  })
  .transform((value) => ({
    songTitle: value.songTitle,
    artist: value.artist,
    keyTonic: value.keyTonic,
    mode: value.mode,
    sourceUrl: normalizeYouTubeReference(value.sourceUrl),
    ...(value.titleSpellingOverride === undefined ? {} : { titleSpellingOverride: value.titleSpellingOverride }),
  }));

export type SavedSongInput = z.output<typeof savedSongInputSchema>;

export interface SavedSong {
  id: string;
  userId: string;
  songTitle: string;
  titleSpellingOverride?: boolean;
  artist: string | null;
  keyTonic: KeyTonic;
  mode: KeyMode;
  sourceUrl: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface SavedSongRow {
  id: string;
  user_id: string;
  song_title: string;
  title_spelling_override?: boolean;
  artist: string | null;
  key_tonic: KeyTonic;
  mode: KeyMode;
  source_url: string | null;
  created_at: string;
  updated_at?: string;
}

export interface AdminSavedSong extends SavedSong {
  ownerName: string | null;
  ownerEmail: string | null;
}

export interface AdminSavedSongRow extends SavedSongRow {
  owner_name: string | null;
  owner_email: string | null;
}

export function fromAdminSavedSongRow(row: AdminSavedSongRow): AdminSavedSong {
  return {
    ...fromSavedSongRow(row),
    ownerName: row.owner_name,
    ownerEmail: row.owner_email,
  };
}

export function fromSavedSongRow(row: SavedSongRow): SavedSong {
  return {
    id: row.id,
    userId: row.user_id,
    songTitle: row.song_title,
    ...(row.title_spelling_override === undefined ? {} : { titleSpellingOverride: row.title_spelling_override }),
    artist: row.artist,
    keyTonic: row.key_tonic,
    mode: row.mode,
    sourceUrl: row.source_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
