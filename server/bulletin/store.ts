import { createClient } from "@supabase/supabase-js";
import type { BulletinChange } from "../../shared/bulletin";

export async function insertBulletinChange(change: BulletinChange, commit: string) {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Bulletin storage unavailable");
  const database = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await database.from("bulletin_entries").upsert(
    { ...change, source_commit: commit },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (error) throw new Error("Bulletin storage unavailable");
}
