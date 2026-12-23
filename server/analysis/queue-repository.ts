import type { SupabaseClient } from "@supabase/supabase-js";
import type { QueueEntryStatus } from "@shared/analysis-queue";
import type { ProviderResult } from "../providers/types";
import { QueueStorageUnavailable } from "./queue-database";

export type QueueOwner = { userId: string } | { guestHash: string };

export interface QueueRecord {
  id: string;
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

  async enqueue(owner: QueueOwner, url: string): Promise<string | null> {
    const { data, error } = await this.db.rpc("enqueue_analysis", {
      p_owner: "userId" in owner ? owner.userId : null,
      p_guest_hash: "guestHash" in owner ? owner.guestHash : null,
      p_url: url,
    });
    if (error) throw new QueueStorageUnavailable();
    return data as string | null;
  }

  async claim(): Promise<QueueRecord | null> {
    const { data, error } = await this.db.rpc("claim_analysis");
    if (error) throw new QueueStorageUnavailable();
    return (data?.[0] as QueueRecord | undefined) ?? null;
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
}
