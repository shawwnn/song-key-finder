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
}
