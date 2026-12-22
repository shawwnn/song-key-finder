import { apiUrl } from "./api-url";
import { supabase } from "./supabase";
import type { SongToolRead } from "@shared/song-tools";

export async function readSharedSongTool<T>(setlistId: string, input: SongToolRead): Promise<T> {
  const session = await supabase?.auth.getSession();
  const token = session?.data.session?.access_token;
  if (!token) throw new Error("Sign in to access song tools.");
  const response = await fetch(apiUrl(`/api/setlists/${encodeURIComponent(setlistId)}/song-tools/read`), {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error("Song tools are unavailable.");
  return await response.json() as T;
}
