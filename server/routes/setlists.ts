import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Request, RequestHandler, Response } from "express";
import { z } from "zod";
import { SERVICE_TYPES, type ServiceType } from "../../shared/service-type";
import type {
  SetlistAuditEntry,
  SetlistEdit,
  SetlistEditResult,
  SetlistSummary,
  SetlistView,
} from "@shared/weekly-setlist-edit";
import { validateSongUrl } from "../../shared/validate-song-url";
import { allowedEmails, isAllowedEmail } from "../auth/access-policy";
import { verifyRequestUser } from "../auth/verify-user";
import { parseSharedSlotOrder } from "./setlist-swap";

const idSchema = z.string().uuid();
const editSchema = z
  .object({
    field: z.enum([
      "song",
      "singer",
      "key",
      "youtube_url",
      "order",
      "service_date",
      "setlist",
    ]),
    section: z.enum(["praise", "worship"]).nullable(),
    position: z.union([z.literal(1), z.literal(2)]).nullable(),
    value: z.string().max(2048).nullable(),
    expected: z.string().max(8192).nullable(),
    confirmed: z.boolean(),
  })
  .strict()
  .superRefine((input, context) => {
    const slot = ["song", "key", "youtube_url"].includes(input.field);
    const section = slot || input.field === "singer" || input.field === "order";
    if (
      (slot && (!input.section || !input.position)) ||
      (!slot && input.position !== null) ||
      (section ? !input.section : input.section !== null)
    ) {
      context.addIssue({ code: "custom", message: "Invalid field location." });
    }
    if (input.field === "song" && input.value !== null)
      context.addIssue({ code: "custom", message: "Use the protected song picker." });
    if (
      input.field === "key" &&
      input.value !== null &&
      (input.value.length < 1 || input.value.length > 12)
    )
      context.addIssue({ code: "custom", message: "Invalid key." });
    if (
      input.field === "singer" &&
      input.value !== null &&
      !idSchema.safeParse(input.value).success
    )
      context.addIssue({ code: "custom", message: "Invalid singer." });
    if (
      input.field === "youtube_url" &&
      input.value !== null &&
      (!input.value.startsWith("https://") ||
        validateSongUrl(input.value).status !== "valid")
    )
      context.addIssue({ code: "custom", message: "Invalid YouTube link." });
    if (
      input.field === "service_date" &&
      (!input.value || !/^\d{4}-\d{2}-\d{2}$/.test(input.value))
    )
      context.addIssue({ code: "custom", message: "Invalid date." });
  });

const selectSetlist =
  "id,team_id,service_date,service_type,custom_service_label,praise_leader_id,worship_leader_id," +
  "praise_leader_member:setlist_roster_members!setlists_praise_leader_member_id_fkey(id,display_name)," +
  "worship_leader_member:setlist_roster_members!setlists_worship_leader_member_id_fkey(id,display_name)," +
  "setlist_items(id,position,section,service_key,youtube_url,song_version_id,song_leader_member_id,song_leader_source," +
  "song_leader:setlist_roster_members!setlist_items_song_leader_member_id_fkey(display_name),song:songs(id,title))";

function mapSetlist(row: any): SetlistView {
  const section = (name: "praise" | "worship") => {
    const member = row[`${name}_leader_member`];
    const legacyId = row[`${name}_leader_id`];
    return {
      leader: member?.id
        ? { id: member.id, name: member.display_name }
        : legacyId
          ? { id: legacyId, name: "Assigned leader" }
          : null,
      slots: [1, 2].map((position) => {
        const item = row.setlist_items?.find(
          (item: any) => item.section === name && item.position === position,
        );
        return item?.song
          ? {
              songId: item.song.id,
              slotId: item.id,
              versionId: item.song_version_id ?? null,
              songLeader: {
                memberId: item.song_leader_member_id ?? null,
                name: item.song_leader?.display_name ?? null,
                source: item.song_leader_source ?? null,
              },
              title: item.song.title,
              ...(item.service_key ? { key: item.service_key } : {}),
              ...(item.youtube_url ? { youtubeUrl: item.youtube_url } : {}),
            }
          : null;
      }) as SetlistView["praise"]["slots"],
    };
  };
  return {
    id: row.id,
    teamId: row.team_id,
    serviceDate: row.service_date,
    serviceType: row.service_type as ServiceType,
    customServiceLabel: row.custom_service_label ?? null,
    praise: section("praise"),
    worship: section("worship"),
  };
}

type AuthorizedHandler = (
  req: Request,
  res: Response,
  db: SupabaseClient,
  actor: string,
) => Promise<void>;

export function authorized(handler: AuthorizedHandler): RequestHandler {
  return async (req, res) => {
    const url = process.env.VITE_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (
      !url ||
      !key ||
      !process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      !allowedEmails().size
    ) {
      res.status(503).json({ code: "SETLISTS_NOT_CONFIGURED" });
      return;
    }
    try {
      const identity = await verifyRequestUser(req);
      if (identity.status !== "authenticated") {
        res.status(401).json({ code: "AUTH_UNAUTHORIZED" });
        return;
      }
      if (!isAllowedEmail(identity.user.email)) {
        res.status(403).json({ code: "AUTH_FORBIDDEN" });
        return;
      }
      const db = createClient(url, key, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      await handler(req, res, db, identity.user.id);
    } catch {
      if (!res.headersSent)
        res.status(503).json({ code: "SETLISTS_UNAVAILABLE" });
    }
  };
}

export function checkedId(req: Request, res: Response): string | null {
  const parsed = idSchema.safeParse(req.params.id);
  if (!parsed.success) {
    res.status(400).json({ code: "INVALID_SETLIST" });
    return null;
  }
  return parsed.data;
}

function offset(req: Request): number {
  const value = Number(req.query.offset ?? 0);
  return Number.isSafeInteger(value) && value >= 0 && value <= 1_000_000
    ? value
    : 0;
}

export const listSetlists = authorized(async (req, res, db) => {
  const start = offset(req);
  const upcoming = req.query.upcoming === "1";
  if (req.query.upcoming !== undefined && !upcoming) {
    res.status(400).json({ code: "INVALID_SETLIST" });
    return;
  }
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const from = req.query.from;
  const to = req.query.to;
  if (
    (from !== undefined || to !== undefined) &&
    (typeof from !== "string" ||
      typeof to !== "string" ||
      !datePattern.test(from) ||
      !datePattern.test(to) ||
      from > to)
  ) {
    res.status(400).json({ code: "INVALID_SETLIST" });
    return;
  }
  let query = db.from("setlists").select(selectSetlist).is("deleted_at", null);
  if (upcoming) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((entry) => entry.type === type)!.value;
    query = query.gte(
      "service_date",
      `${part("year")}-${part("month")}-${part("day")}`,
    );
  }
  if (typeof from === "string" && typeof to === "string")
    query = query.gte("service_date", from).lte("service_date", to);
  const { data, error } = await query
    .order("service_date", { ascending: upcoming })
    .order("id")
    .range(start, start + 100);
  if (error) throw error;
  const items: SetlistSummary[] = (data ?? []).slice(0, 100).map(mapSetlist);
  res.json({ items, hasMore: (data?.length ?? 0) > 100 });
});

export const createServiceSetlist = authorized(async (req, res, db, actor) => {
  const schema = z
    .object({
      teamId: idSchema,
      date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .refine((value) => {
          const parsed = new Date(`${value}T00:00:00Z`);
          return (
            !Number.isNaN(parsed.getTime()) &&
            parsed.toISOString().slice(0, 10) === value
          );
        }),
      type: z
        .string()
        .refine((value) => SERVICE_TYPES.some((item) => item.value === value)),
      customLabel: z.string().trim().max(100).nullable(),
    })
    .strict()
    .refine((input) => input.type !== "others" || Boolean(input.customLabel));
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ code: "INVALID_EDIT" });
    return;
  }
  const { data, error } = await db.rpc("create_shared_service_setlist", {
    p_actor: actor,
    p_team_id: parsed.data.teamId,
    p_service_date: parsed.data.date,
    p_service_type: parsed.data.type,
    p_custom_label: parsed.data.customLabel,
  });
  if (error?.code === "42501") {
    res.status(403).json({ code: "ADMIN_REQUIRED" });
    return;
  }
  if (error?.code === "23505") {
    res.status(409).json({ code: "SERVICE_DATE_IN_USE" });
    return;
  }
  if (
    error &&
    ["23514", "23503", "22023", "22007", "22008"].includes(error.code)
  ) {
    res.status(400).json({ code: "INVALID_EDIT" });
    return;
  }
  if (error) throw error;
  res.status(201).json({ id: data });
});

async function sendSetlist(
  res: Response,
  db: SupabaseClient,
  id: string,
  context?: any,
) {
  if (!context) {
    const { data, error } = await db.rpc("shared_setlist_week_context");
    if (error) throw error;
    context = data;
  }
  let query = db.from("setlists").select(selectSetlist).is("deleted_at", null);
  query = query.eq("id", id);
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  if (!data) {
    res.status(404).json({ code: "SETLIST_NOT_FOUND" });
    return;
  }
  const { data: members, error: membersError } = await db
    .from("setlist_roster_members")
    .select("id,display_name")
    .eq("team_id", (data as any).team_id)
    .order("display_name");
  if (membersError) throw membersError;
  res.json({
    setlist: mapSetlist(data),
    members: (members ?? []).map((m) => ({ id: m.id, name: m.display_name })),
    activeServiceDate: context.active_service_date,
    rolloverInMs: Number(context.rollover_in_ms),
  });
}

export const currentSetlist = authorized(async (_req, res, db, actor) => {
  const { data, error } = await db.rpc("ensure_current_shared_setlist", {
    p_actor: actor,
  });
  if (error) throw error;
  await sendSetlist(res, db, data.setlist_id, data);
});
// Find adjacent active services in date order, including services on the same date.
export const serviceNeighbors = authorized(async (req, res, db) => {
  const id = checkedId(req, res);
  if (!id) return;
  const { data: current, error } = await db
    .from("setlists")
    .select("id,service_date,service_type,custom_service_label")
    .is("deleted_at", null)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!current) {
    res.status(404).json({ code: "SETLIST_NOT_FOUND" });
    return;
  }
  const date = current.service_date;
  const adjacent = (direction: "lt" | "gt") =>
    db
      .from("setlists")
      .select("id")
      .is("deleted_at", null)
      .or(
        `service_date.${direction}.${date},and(service_date.eq.${date},id.${direction}.${id})`,
      )
      .order("service_date", { ascending: direction === "gt" })
      .order("id", { ascending: direction === "gt" })
      .limit(1)
      .maybeSingle();
  const [previous, next] = await Promise.all([adjacent("lt"), adjacent("gt")]);
  if (previous.error) throw previous.error;
  if (next.error) throw next.error;
  res.json({
    current: {
      id: current.id,
      serviceDate: date,
      serviceType: current.service_type,
      customServiceLabel: current.custom_service_label,
    },
    previousId: previous.data?.id ?? null,
    nextId: next.data?.id ?? null,
  });
});

export const getSetlist = authorized(async (req, res, db) => {
  const id = checkedId(req, res);
  if (id) await sendSetlist(res, db, id);
});

export const setlistHistory = authorized(async (req, res, db) => {
  const id =
    req.query.setlistId === undefined
      ? null
      : idSchema.safeParse(req.query.setlistId);
  if (id && !id.success) {
    res.status(400).json({ code: "INVALID_SETLIST" });
    return;
  }
  const { data, error } = await db.rpc("read_shared_setlist_audit", {
    p_setlist_id: id?.data ?? null,
    p_offset: offset(req),
    p_limit: 101,
  });
  if (error) throw error;
  const items: SetlistAuditEntry[] = (data ?? [])
    .slice(0, 100)
    .map((row: any) => ({
      id: row.id,
      setlistId: row.setlist_id,
      serviceDate: row.service_date,
      section: row.section,
      position: row.position,
      field: row.field,
      previousValue: row.previous_value,
      nextValue: row.next_value,
      actor: row.actor,
      actorId: row.actor_id,
      changedAt: row.changed_at,
    }));
  res.json({ items, hasMore: (data?.length ?? 0) > 100 });
});

export const editSetlist = authorized(async (req, res, db, actor) => {
  const id = checkedId(req, res);
  if (!id) return;
  const parsed = editSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ code: "INVALID_EDIT" });
    return;
  }
  const input = parsed.data as Omit<SetlistEdit, "setlistId">;
  const order = input.field === "order" ? parseSharedSlotOrder(input.expected) : null;
  if (input.field === "order" && !order) {
    res.status(400).json({ code: "INVALID_EDIT" });
    return;
  }
  const { data, error } = input.field === "order"
    ? await db.rpc("swap_shared_song_slots", {
        p_actor: actor, p_list: id, p_section: input.section, p_expected: order, p_confirmed: input.confirmed,
      })
    : await db.rpc("edit_shared_setlist_with_week_access", {
    p_actor: actor,
    p_setlist_id: id,
    p_field: input.field,
    p_section: input.section,
    p_position: input.position,
    p_value: input.value?.trim() || null,
    p_expected: input.expected,
    p_confirmed: input.confirmed,
      });
  if (error) {
    if (error.code === "42501") {
      res.status(403).json({ code: "WEEK_EDIT_FORBIDDEN" });
      return;
    }
    if (
      ["22023", "22007", "22008", "22P02", "23514", "23503"].includes(
        error.code,
      )
    ) {
      res.status(400).json({ code: "INVALID_EDIT" });
      return;
    }
    throw error;
  }
  const result = data as SetlistEditResult;
  if (result.status === "conflict") {
    res.status(409).json(result);
    return;
  }
  res.json(result);
});
