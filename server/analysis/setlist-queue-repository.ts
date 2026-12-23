import type { SupabaseClient } from "@supabase/supabase-js";
import { QueueStorageUnavailable } from "./queue-database";
import type { QueueRecord } from "./queue-repository";

export class SetlistQueueAccessError extends Error {
  constructor(readonly code: "FORBIDDEN" | "CHANGED") { super(code); }
}

export class SetlistQueueRepository {
  constructor(private readonly db: SupabaseClient) {}

  async enqueue(user: string, item: string, url: string): Promise<string | null> {
    const { data, error } = await this.db.rpc("enqueue_setlist_analysis", {
      p_user: user, p_item: item, p_url: url,
    });
    if (error?.code === "42501") throw new SetlistQueueAccessError("FORBIDDEN");
    if (error?.code === "22023") throw new SetlistQueueAccessError("CHANGED");
    if (error) throw new QueueStorageUnavailable();
    return data as string | null;
  }

  async read(user: string, item: string): Promise<QueueRecord | null> {
    const access = await this.db.rpc("can_edit_analysis_setlist", { p_user: user, p_item: item });
    if (access.error) throw new QueueStorageUnavailable();
    if (!access.data) throw new SetlistQueueAccessError("FORBIDDEN");
    const current = await this.db.from("setlist_items").select("youtube_url").eq("id", item).maybeSingle();
    if (current.error) throw new QueueStorageUnavailable();
    const cutoff = new Date(Date.now() - 86_400_000).toISOString();
    const { data, error } = await this.db.from("analysis_queue_entries").select("*")
      .eq("setlist_item_id", item).or(`completed_at.is.null,completed_at.gt.${cutoff}`)
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (error) throw new QueueStorageUnavailable();
    if (!data || (data.completed_at && data.url !== current.data?.youtube_url)) return null;
    return data as QueueRecord;
  }
}
