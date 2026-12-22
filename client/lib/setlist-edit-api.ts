import { apiUrl } from "@/lib/api-url";
import { supabase } from "@/lib/supabase";
import type {
  SetlistAuditEntry,
  SetlistEdit,
  SetlistEditResult,
  SetlistSummary,
  SetlistView,
} from "@shared/weekly-setlist-edit";

async function request<T>(path: string, body?: unknown): Promise<T> {
  const session = await supabase?.auth.getSession();
  const token = session?.data.session?.access_token;
  if (!token) throw new Error("Sign in to access setlists.");
  const response = await fetch(apiUrl(path), {
    method: body === undefined ? "GET" : "POST",
    headers: {
      authorization: `Bearer ${token}`,
      ...(body === undefined ? {} : { "content-type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const data = await response.json();
  if (response.status === 409 && data.status === "conflict") return data as T;
  if (!response.ok) {
    if (data.code === "SERVICE_DATE_IN_USE")
      throw new Error(
        "An active setlist already exists for this team and date. Open it from Browse service setlists.",
      );
    if (data.code === "SETLIST_NOT_FOUND")
      throw new Error("Setlist not found.");
    if (data.code === "INVALID_EDIT")
      throw new Error("Check the value and try again.");
    if (data.code === "WEEK_EDIT_FORBIDDEN")
      throw new Error(
        "Only admins can edit past weeks. Future weeks are read-only.",
      );
    if (data.code === "ADMIN_REQUIRED" || response.status === 403)
      throw new Error("Access denied.");
    if (response.status === 401) throw new Error("Please sign in again.");
    throw new Error("Setlists are unavailable. Please try again.");
  }
  return data as T;
}

export function getSetlist(id?: string) {
  return request<{
    setlist: SetlistView;
    members: { id: string; name: string }[];
    activeServiceDate: string;
    rolloverInMs: number;
  }>(
    `/api/setlists/${id ? encodeURIComponent(id) : "current"}`,
    id ? undefined : {},
  );
}
export function saveSetlistEdit(edit: SetlistEdit) {
  const { setlistId, ...body } = edit;
  return request<SetlistEditResult>(
    `/api/setlists/${encodeURIComponent(setlistId)}/edit`,
    body,
  );
}
export function getSetlistSummaries(offset = 0) {
  return request<{ items: SetlistSummary[]; hasMore: boolean }>(
    `/api/setlists?offset=${offset}`,
  );
}
export function getServiceNeighbors(id: string) {
  return request<{
    current: Pick<
      SetlistSummary,
      "id" | "serviceDate" | "serviceType" | "customServiceLabel"
    >;
    previousId: string | null;
    nextId: string | null;
  }>(`/api/setlists/${encodeURIComponent(id)}/neighbors`);
}
export function getUpcomingServices(offset = 0) {
  const query = new URLSearchParams({ upcoming: "1", offset: String(offset) });
  return request<{ items: SetlistSummary[]; hasMore: boolean }>(
    `/api/setlists?${query}`,
  );
}
export function getSetlistHistory(offset = 0, setlistId?: string) {
  const query = new URLSearchParams({ offset: String(offset) });
  if (setlistId) query.set("setlistId", setlistId);
  return request<{ items: SetlistAuditEntry[]; hasMore: boolean }>(
    `/api/setlists/history?${query}`,
  );
}

export function createServiceSetlist(input: {
  teamId: string;
  date: string;
  type: import("@shared/service-type").ServiceType;
  customLabel: string | null;
}) {
  return request<{ id: string }>("/api/setlists/services", input);
}

export async function getServicesForWeek(
  start: string,
  end: string,
): Promise<SetlistSummary[]> {
  const items: SetlistSummary[] = [];
  let offset = 0;
  for (;;) {
    const query = new URLSearchParams({
      from: start,
      to: end,
      offset: String(offset),
    });
    const page = await request<{ items: SetlistSummary[]; hasMore: boolean }>(
      `/api/setlists?${query}`,
    );
    items.push(...page.items);
    if (!page.hasMore || !page.items.length) return items;
    offset += page.items.length;
  }
}
