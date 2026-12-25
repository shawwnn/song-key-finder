import type { BulletinEntry } from "@shared/bulletin";
import { supabase } from "./supabase";

const fields = "id, feature, kind, title, description, status, published_at";

function database() {
  if (!supabase) throw new Error("Bulletin storage is unavailable.");
  return supabase;
}

export async function readPublishedBulletins(offset = 0, limit = 20): Promise<BulletinEntry[]> {
  const { data, error } = await database().from("bulletin_entries").select(fields)
    .eq("status", "published").order("published_at", { ascending: false })
    .order("id", { ascending: false }).range(offset, offset + limit - 1);
  if (error) throw new Error("Updates could not be loaded.");
  return (data ?? []) as BulletinEntry[];
}

export async function readAdminBulletins(): Promise<BulletinEntry[]> {
  const { data, error } = await database().from("bulletin_entries").select(fields)
    .in("status", ["draft", "published", "unpublished"]).order("created_at", { ascending: false });
  if (error) throw new Error("Bulletin drafts could not be loaded.");
  return (data ?? []) as BulletinEntry[];
}

export async function updateBulletin(id: string, changes: Partial<Pick<BulletinEntry,
  "title" | "description" | "status">>): Promise<void> {
  const { error } = await database().from("bulletin_entries").update(changes).eq("id", id).select("id").single();
  if (error) throw new Error("The bulletin could not be updated.");
}

export async function readBulletinDraftCount(): Promise<number> {
  const { count, error } = await database().from("bulletin_entries")
    .select("id", { count: "exact", head: true }).eq("status", "draft");
  if (error) throw new Error("Bulletin drafts could not be counted.");
  return count ?? 0;
}
