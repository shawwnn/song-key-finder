import { z } from "zod";
import { SavedSongsRequestError, SavedSongsUnavailableError } from "./saved-songs-repository";

/** Controlled feedback only: never display raw database messages or submitted values. */
export function savedSongErrorFeedback(error: unknown): string {
  if (error instanceof SavedSongsUnavailableError) return "Saved Songs is not configured in this environment yet. [CONFIGURATION]";
  if (error instanceof z.ZodError) {
    const labels: Record<string, string> = { artist: "Artist", songTitle: "Song title", keyTonic: "Key", mode: "Mode", sourceUrl: "YouTube URL" };
    const fields = [...new Set(error.issues.map((issue) => labels[String(issue.path[0])] ?? "Song details"))];
    return `Could not save: check ${fields.join(", ")}. [VALIDATION]`;
  }
  if (error instanceof SavedSongsRequestError) {
    const code = error.code && /^(?:[A-Z0-9]{5}|PGRST\d{3})$/.test(error.code) ? error.code : "DATABASE";
    if (["PGRST204", "42703", "42P01", "PGRST205"].includes(code)) return `Saved Songs database schema is unavailable or out of date. Check the configured project's migrations. [${code}]`;
    if (["42501", "PGRST301", "PGRST302", "PGRST303", "28000"].includes(code)) return `The database refused access. Sign in again; if it continues, check saved-song permissions. [${code}]`;
    if (["23514", "23502", "22001"].includes(code)) return `The database rejected the song details. Check the title, Artist, key, mode, and YouTube URL. [${code}]`;
    return `The database could not save your song. Try again. [${code}]`;
  }
  if (error instanceof TypeError) return "Could not connect to Saved Songs. Check your connection and try again. [NETWORK]";
  return "An unexpected error interrupted saving. Try again. [UNEXPECTED]";
}
