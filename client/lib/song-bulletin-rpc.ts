import { supabase } from "@/lib/supabase";

const messages: Record<string, string> = {
  MERGE_PREVIEW_CHANGED: "The songs changed. Refresh the preview before merging.",
  MERGE_SERVICE_CONFLICT: "Both songs occur in the same service. Correct the conflict first.",
  MERGE_INVALID_LEGACY_VIDEO: "Correct the source song's invalid video links first.",
  CONCERN_NOT_PENDING: "This concern has already been resolved. Refresh the bulletin.",
};

export async function bulletinRpc<T>(
  name: string,
  params?: Record<string, string | number | null>,
): Promise<T> {
  if (!supabase) throw new Error("The bulletin requires a connection to Supabase.");
  const { data, error } = await supabase.rpc(name, params);
  if (error) throw new Error(messages[error.message] ?? "The bulletin request failed. Please refresh and try again.");
  return data as T;
}

export function notifyBulletinChanged() {
  window.dispatchEvent(new Event("song-bulletin-changed"));
}
