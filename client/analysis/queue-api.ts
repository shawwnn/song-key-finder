import type { SetlistComparison } from "@shared/setlist-comparison";
import type { ComparisonApplyRequest, ComparisonApplyResult } from "@shared/setlist-comparison-request";
import type { QueueEntry, QueueSourceMetadata } from "@shared/analysis-queue";
import type { QueueActivityResponse, QueueSubmitResponse } from "@shared/analysis-queue-response";
import { apiUrl } from "@/lib/api-url";
import { supabase } from "@/lib/supabase";

export class QueueRequestError extends Error {
  constructor(readonly code: string, message: string) {
    super(message);
  }
}

async function queueRequest<T>(path: string, guestToken?: string, body?: unknown): Promise<T> {
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  const headers = new Headers();
  if (session) headers.set("authorization", `Bearer ${session.access_token}`);
  if (guestToken) headers.set("x-analysis-guest", guestToken);
  if (body !== undefined) headers.set("content-type", "application/json");
  const response = await fetch(apiUrl(`/api/analysis-queue${path}`), {
    method: body === undefined ? "GET" : "POST",
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new QueueRequestError(data?.error?.code ?? "UNAVAILABLE", data?.error?.message ?? "Analysis is unavailable.");
  }
  return data as T;
}

export const queueApi = {
  config: () => queueRequest<{ enabled: boolean }>("/config"),
  list: (token?: string, offset = 0) => queueRequest<QueueActivityResponse>(`?offset=${offset}`, token),
  submit: (url: string, token?: string, metadata?: QueueSourceMetadata | null) =>
    queueRequest<QueueSubmitResponse>("", token, { url, metadata }),
  setlist: (item: string) => queueRequest<{
    entry: QueueEntry | null; comparison: SetlistComparison | null;
  }>(`/setlist/${item}`),
  submitSetlist: (item: string, url: string) =>
    queueRequest<QueueSubmitResponse>(`/setlist/${item}`, undefined, { url }),
  applyComparison: (item: string, request: ComparisonApplyRequest) =>
    queueRequest<ComparisonApplyResult>(`/setlist/${item}/apply`, undefined, request),
  transfer: (token: string) => queueRequest<{ transferred: number }>("/transfer", token, { consent: true }),
};

export async function readQueueActivity(token?: string): Promise<QueueActivityResponse> {
  const first = await queueApi.list(token);
  let offset = first.nextOffset;
  while (offset !== undefined) {
    const page = await queueApi.list(token, offset);
    first.entries.push(...page.entries);
    offset = page.nextOffset;
  }
  return first;
}
