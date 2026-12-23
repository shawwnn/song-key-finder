import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export class QueueStorageUnavailable extends Error {
  constructor() {
    super("Queue storage is unavailable.");
    this.name = "QueueStorageUnavailable";
  }
}

export function createQueueDatabase(): SupabaseClient {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new QueueStorageUnavailable();
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
