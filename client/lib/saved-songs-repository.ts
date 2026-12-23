import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import {
  fromSavedSongRow,
  savedSongInputSchema,
  type SavedSong,
  type SavedSongInput,
  type SavedSongRow,
} from "@/lib/saved-song";
import { supabase } from "@/lib/supabase";

const SELECT_COLUMNS =
  "id,user_id,song_title,title_spelling_override,artist,key_tonic,mode,source_url,created_at";
const uuidSchema = z.string().uuid();

export class SavedSongsUnavailableError extends Error {
  constructor() {
    super("Saved songs are not configured yet.");
    this.name = "SavedSongsUnavailableError";
  }
}

export class SavedSongsRequestError extends Error {
  constructor(
    message = "The saved-song request failed.",
    public readonly code?: string,
  ) {
    super(message);
    this.name = "SavedSongsRequestError";
  }
}

function client(): SupabaseClient {
  if (!supabase) throw new SavedSongsUnavailableError();
  return supabase;
}

function mapRows(rows: unknown): SavedSong[] {
  return ((rows ?? []) as SavedSongRow[]).map(fromSavedSongRow);
}

export async function listSavedSongs(): Promise<SavedSong[]> {
  const { data, error } = await client()
    .from("saved_songs")
    .select(SELECT_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) throw new SavedSongsRequestError(undefined, error.code);
  return mapRows(data);
}

export async function createSavedSong(
  rawInput: unknown,
  userId: string,
  idempotencyKey?: string,
): Promise<SavedSong> {
  const input = savedSongInputSchema.parse(rawInput);
  const validUserId = uuidSchema.parse(userId);
  const validIdempotencyKey = idempotencyKey
    ? uuidSchema.parse(idempotencyKey)
    : undefined;
  const { data, error } = await client()
    .from("saved_songs")
    .upsert(toRowInput(input, validUserId, validIdempotencyKey), {
      onConflict: "idempotency_key",
    })
    .select(SELECT_COLUMNS)
    .single();

  if (error || !data) throw new SavedSongsRequestError(undefined, error?.code);
  return fromSavedSongRow(data as SavedSongRow);
}

export async function updateSavedSong(
  id: string,
  rawInput: unknown,
): Promise<SavedSong> {
  const validId = uuidSchema.parse(id);
  const input = savedSongInputSchema.parse(rawInput);
  const { data, error } = await client()
    .from("saved_songs")
    .update({
      song_title: input.songTitle,
      ...(input.titleSpellingOverride === undefined ? {} : { title_spelling_override: input.titleSpellingOverride }),
      artist: input.artist,
      key_tonic: input.keyTonic,
      mode: input.mode,
      source_url: input.sourceUrl,
    })
    .eq("id", validId)
    .select(SELECT_COLUMNS)
    .single();

  if (error || !data) throw new SavedSongsRequestError(undefined, error?.code);
  return fromSavedSongRow(data as SavedSongRow);
}

export async function deleteSavedSong(id: string): Promise<void> {
  const validId = uuidSchema.parse(id);
  const { data, error } = await client()
    .from("saved_songs")
    .delete()
    .eq("id", validId)
    .select("id")
    .maybeSingle();
  if (error || !data) throw new SavedSongsRequestError(undefined, error?.code);
}

function toRowInput(
  input: SavedSongInput,
  userId: string,
  idempotencyKey?: string,
) {
  return {
    user_id: userId,
    song_title: input.songTitle,
    ...(input.titleSpellingOverride === undefined ? {} : { title_spelling_override: input.titleSpellingOverride }),
    artist: input.artist,
    key_tonic: input.keyTonic,
    mode: input.mode,
    source_url: input.sourceUrl,
    ...(idempotencyKey ? { idempotency_key: idempotencyKey } : {}),
  };
}
