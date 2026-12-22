import { apiUrl } from "./api-url";
import { supabase } from "./supabase";
import type { SongToolRead, SongToolWrite } from "@shared/song-tools";
import type { SetlistEditResult } from "@shared/weekly-setlist-edit";

async function requestSongTool<T>(setlistId: string, operation: "read" | "write", input: SongToolRead | SongToolWrite) {
  const session = await supabase?.auth.getSession();
  const token = session?.data.session?.access_token;
  if (!token) throw new Error("Sign in to access song tools.");
  const response = await fetch(apiUrl(`/api/setlists/${encodeURIComponent(setlistId)}/song-tools/${operation}`), {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    if (error.code === "SONG_ALREADY_IN_SETLIST") throw new Error("This song is already in this service.");
    if (error.code === "WEEK_EDIT_FORBIDDEN") throw new Error("This service cannot be edited.");
    throw new Error("Song tools are unavailable.");
  }
  return await response.json() as T;
}

export function readSharedSongTool<T>(setlistId: string, input: SongToolRead) {
  return requestSongTool<T>(setlistId, "read", input);
}

export function writeSharedSongTool(setlistId: string, input: SongToolWrite) {
  return requestSongTool<SetlistEditResult>(setlistId, "write", input);
}
