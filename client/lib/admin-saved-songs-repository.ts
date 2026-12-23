import { z } from "zod";

import {
  fromSavedSongRow,
  fromAdminSavedSongRow,
  type AdminSavedSong,
  type AdminSavedSongRow,
  savedSongInputSchema,
  type SavedSong,
  type SavedSongInput,
  type SavedSongRow,
} from "@/lib/saved-song";
import { createIdempotencyKey } from "@/lib/idempotency";
import { SavedSongsRequestError, SavedSongsUnavailableError } from "@/lib/saved-songs-repository";
import { supabase } from "@/lib/supabase";

const uuidSchema = z.string().uuid();
export interface AdminDeleteResult {
  deleted: boolean;
  replayed: boolean;
}

function client() {
  if (!supabase) throw new SavedSongsUnavailableError();
  return supabase;
}

function requestError(error: { code?: string } | null | undefined): SavedSongsRequestError {
  return new SavedSongsRequestError(undefined, error?.code);
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, entry]) => [key, canonicalize(entry)]),
  );
}

function fallbackHash(value: string): string {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export async function createAdminRequestHash(value: unknown): Promise<string> {
  const encoded = new TextEncoder().encode(JSON.stringify(canonicalize(value)));
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) return fallbackHash(new TextDecoder().decode(encoded));
  const digest = await subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function dedupeSavedSongs<T extends SavedSong>(rows: T[]): T[] {
  const unique = new Map<string, T>();
  for (const row of rows) if (!unique.has(row.id)) unique.set(row.id, row);
  return [...unique.values()];
}

function mapRow(data: unknown): SavedSong {
  return fromSavedSongRow(data as SavedSongRow);
}

export async function isCurrentUserSavedSongAdmin(): Promise<boolean> {
  const { data, error } = await client().rpc("current_user_is_saved_song_admin");
  if (error) throw requestError(error);
  return data === true;
}

export async function listAdminSavedSongs(): Promise<AdminSavedSong[]> {
  const { data, error } = await client().rpc("admin_list_saved_songs_with_spelling");
  if (error) throw requestError(error);
  return dedupeSavedSongs(((data ?? []) as AdminSavedSongRow[]).map(fromAdminSavedSongRow));
}

export async function createSavedSongAsAdmin(
  rawInput: unknown,
  userId: string,
  operationId = createIdempotencyKey(),
): Promise<SavedSong> {
  const validUserId = uuidSchema.parse(userId);
  const validOperationId = uuidSchema.parse(operationId);
  const input: SavedSongInput = savedSongInputSchema.parse(rawInput);
  const requestHash = await createAdminRequestHash({
    action: "create",
    targetUserId: validUserId,
    input,
  });
  const rpc = input.titleSpellingOverride === undefined
    ? "admin_create_saved_song" : "admin_create_saved_song_with_spelling";
  const { data, error } = await client().rpc(rpc, {
    p_operation_id: validOperationId,
    p_saved_song_id: validOperationId,
    p_target_user_id: validUserId,
    p_request_hash: requestHash,
    p_song_title: input.songTitle,
    p_artist: input.artist,
    p_key_tonic: input.keyTonic,
    p_mode: input.mode,
    p_source_url: input.sourceUrl,
    ...(input.titleSpellingOverride === undefined ? {} : { p_title_spelling_override: input.titleSpellingOverride }),
    p_idempotency_key: validOperationId,
  });
  if (error || !data) throw requestError(error);
  return mapRow(data);
}

export async function updateSavedSongAsAdmin(
  id: string,
  rawInput: unknown,
  operationId = createIdempotencyKey(),
): Promise<SavedSong> {
  const validId = uuidSchema.parse(id);
  const validOperationId = uuidSchema.parse(operationId);
  const input: SavedSongInput = savedSongInputSchema.parse(rawInput);
  const requestHash = await createAdminRequestHash({
    action: "update",
    savedSongId: validId,
    input,
  });
  const rpc = input.titleSpellingOverride === undefined
    ? "admin_update_saved_song" : "admin_update_saved_song_with_spelling";
  const { data, error } = await client().rpc(rpc, {
    p_operation_id: validOperationId,
    p_saved_song_id: validId,
    p_request_hash: requestHash,
    p_song_title: input.songTitle,
    p_artist: input.artist,
    p_key_tonic: input.keyTonic,
    p_mode: input.mode,
    p_source_url: input.sourceUrl,
    ...(input.titleSpellingOverride === undefined ? {} : { p_title_spelling_override: input.titleSpellingOverride }),
  });
  if (error || !data) throw requestError(error);
  return mapRow(data);
}

export async function deleteSavedSongAsAdmin(
  id: string,
  operationId = createIdempotencyKey(),
): Promise<AdminDeleteResult> {
  const validId = uuidSchema.parse(id);
  const validOperationId = uuidSchema.parse(operationId);
  const requestHash = await createAdminRequestHash({
    action: "delete",
    savedSongId: validId,
  });
  const { data, error } = await client().rpc("admin_delete_saved_song", {
    p_operation_id: validOperationId,
    p_saved_song_id: validId,
    p_request_hash: requestHash,
  });
  if (error || !data) throw requestError(error);
  return data as AdminDeleteResult;
}
