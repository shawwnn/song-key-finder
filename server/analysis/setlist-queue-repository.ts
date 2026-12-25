import type { ComparisonApplyRequest, ComparisonApplyResult } from "@shared/setlist-comparison-request";
import type { SupabaseClient } from "@supabase/supabase-js";
import { QueueStorageUnavailable } from "./queue-database";
import type { SetlistComparisonRecord } from "./setlist-comparison-presenter";

export class SetlistQueueAccessError extends Error {
  constructor(readonly code: "FORBIDDEN" | "CHANGED") { super(code); }
}

export class SetlistQueueRepository {
  constructor(private readonly db: SupabaseClient) {}

  async enqueue(user: string, item: string, url: string): Promise<string | null> {
    const { data, error } = await this.db.rpc("enqueue_setlist_comparison", {
      p_user: user, p_item: item, p_url: url,
    });
    if (error?.code === "42501") throw new SetlistQueueAccessError("FORBIDDEN");
    if (error?.code === "22023") throw new SetlistQueueAccessError("CHANGED");
    if (error) throw new QueueStorageUnavailable();
    return data as string | null;
  }

  async apply(user: string, item: string, request: ComparisonApplyRequest): Promise<ComparisonApplyResult> {
    const { data, error } = await this.db.rpc("apply_setlist_comparison", {
      p_user: user, p_item: item, p_entry: request.entryId, p_expected: request.expected,
      p_key: request.key, p_confirmed: request.confirmed,
    });
    if (error?.code === "42501") throw new SetlistQueueAccessError("FORBIDDEN");
    if (error) throw new QueueStorageUnavailable();
    return data as ComparisonApplyResult;
  }

  async read(user: string, item: string): Promise<SetlistComparisonRecord | null> {
    const { data, error } = await this.db.rpc("read_setlist_comparison", { p_user: user, p_item: item });
    if (error?.code === "42501") throw new SetlistQueueAccessError("FORBIDDEN");
    if (error) throw new QueueStorageUnavailable();
    return data as SetlistComparisonRecord | null;
  }
}
