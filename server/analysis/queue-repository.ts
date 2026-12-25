import type { SupabaseClient } from "@supabase/supabase-js";
import type { QueueEntryStatus } from "@shared/analysis-queue";
import type { QueueSourceMetadata } from "@shared/analysis-queue";
import type { SetlistComparisonSnapshot, SetlistSourceMetadata } from "@shared/setlist-comparison";
import type { ProviderResult } from "../providers/types";
import { QueueStorageUnavailable } from "./queue-database";

export type QueueOwner = { userId: string } | { guestHash: string };

export interface QueueRecord {
  id: string;
  purpose?: "analysis" | "setlist";
  comparison_snapshot?: SetlistComparisonSnapshot | null;
  source_metadata?: SetlistSourceMetadata | null;
  metadata_status?: "pending" | "available" | "unavailable" | null;
  owner_user_id: string | null;
  guest_hash: string | null;
  url: string;
  status: QueueEntryStatus;
  attempts: number;
  provider_job_id: string | null;
  lease_token: string | null;
  retry_at: string | null;
  created_at: string;
  started_at: string | null;
  completed_at: string | null;
  result: ProviderResult | null;
  error: { code: string; message: string } | null;
}

export type QueueUpdate =
  | { status: "processing"; jobId: string; nextAt: string }
  | { status: "complete"; result: ProviderResult }
  | { status: "waiting_to_retry"; error: { code: string; message: string }; nextAt: string }
  | { status: "failed"; error: { code: string; message: string } };

export class QueueRepository {
  constructor(private readonly db: SupabaseClient) {}

  async enqueue(owner: QueueOwner, url: string, metadata: QueueSourceMetadata | null): Promise<string | null> {
    const { data, error } = await this.db.rpc("enqueue_analysis_with_metadata", {
      p_owner: "userId" in owner ? owner.userId : null,
      p_guest_hash: "guestHash" in owner ? owner.guestHash : null,
      p_url: url,
      p_metadata: metadata,
    });
    if (error) throw new QueueStorageUnavailable();
    return data as string | null;
  }

  async claim(): Promise<QueueRecord | null> {
    const { data, error } = await this.db.rpc("claim_analysis");
    if (error) throw new QueueStorageUnavailable();
    return (data?.[0] as QueueRecord | undefined) ?? null;
  }

  async storeMetadata(entry: QueueRecord, metadata: SetlistSourceMetadata | null): Promise<boolean> {
    if (!entry.lease_token) throw new QueueStorageUnavailable();
    const { data, error } = await this.db.rpc("store_setlist_analysis_metadata", {
      p_id: entry.id, p_lease: entry.lease_token, p_metadata: metadata,
    });
    if (error) throw new QueueStorageUnavailable();
    return data === true;
  }

  async update(entry: QueueRecord, change: QueueUpdate): Promise<boolean> {
    if (!entry.lease_token) throw new QueueStorageUnavailable();
    const { data, error } = await this.db.rpc("update_analysis_claim", {
      p_id: entry.id,
      p_lease: entry.lease_token,
      p_status: change.status,
      p_job: change.status === "processing" ? change.jobId : null,
      p_result: change.status === "complete" ? change.result : null,
      p_error: "error" in change ? change.error : null,
      p_next: "nextAt" in change ? change.nextAt : null,
    });
    if (error) throw new QueueStorageUnavailable();
    return data === true;
  }

  async list(owner: QueueOwner, offset: number): Promise<{ entries: QueueRecord[]; nextOffset?: number }> {
    const cutoff = new Date(Date.now() - 86_400_000).toISOString();
    let query = this.db.from("analysis_queue_entries").select("*").eq("purpose", "analysis")
      .or(`completed_at.is.null,completed_at.gt.${cutoff}`)
      .order("created_at", { ascending: false }).order("id").range(offset, offset + 100);
    query = "userId" in owner
      ? query.eq("owner_user_id", owner.userId)
      : query.eq("guest_hash", owner.guestHash);
    const { data, error } = await query;
    if (error) throw new QueueStorageUnavailable();
    const entries = (data ?? []) as QueueRecord[];
    return { entries: entries.slice(0, 100), nextOffset: entries.length > 100 ? offset + 100 : undefined };
  }

  async occupied(): Promise<number> {
    const { count, error } = await this.db.from("analysis_queue_entries")
      .select("id", { count: "exact", head: true }).in("status", ["queued", "processing", "waiting_to_retry"]);
    if (error) throw new QueueStorageUnavailable();
    return count ?? 0;
  }

  async prune(): Promise<void> {
    const cutoff = new Date(Date.now() - 86_400_000).toISOString();
    const { error } = await this.db.from("analysis_queue_entries").delete().lt("completed_at", cutoff);
    if (error) throw new QueueStorageUnavailable();
  }

  async transferGuest(guestHash: string, userId: string): Promise<number> {
    const cutoff = new Date(Date.now() - 86_400_000).toISOString();
    const { count, error } = await this.db.from("analysis_queue_entries")
      .update({ owner_user_id: userId, guest_hash: null }, { count: "exact" })
      .eq("guest_hash", guestHash).or(`completed_at.is.null,completed_at.gt.${cutoff}`);
    if (error) throw new QueueStorageUnavailable();
    return count ?? 0;
  }
}
