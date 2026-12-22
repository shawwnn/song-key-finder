import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  verify: vi.fn(),
  createClient: vi.fn(),
  rpc: vi.fn(),
}));
vi.mock("../auth/verify-user", () => ({ verifyRequestUser: mocks.verify }));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));
import {
  createServiceSetlist,
  currentSetlist,
  editSetlist,
  listSetlists,
  serviceNeighbors,
} from "./setlists";

const id = "00000000-0000-4000-8000-000000000004";
const actor = "00000000-0000-4000-8000-000000000001";
function response() {
  const res = { status: vi.fn(), json: vi.fn(), headersSent: false };
  res.status.mockReturnValue(res);
  return res;
}
function request(
  body = {
    field: "song",
    section: "worship",
    position: 1,
    value: "New",
    expected: "Old",
    confirmed: false,
  },
) {
  return { params: { id }, body, query: {} };
}
async function call(req = request()) {
  const res = response();
  await editSetlist(req as any, res as any, vi.fn());
  return res;
}
beforeEach(() => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "public-test");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "server-test");
  vi.stubEnv("AUTH_ALLOWED_EMAILS", "approved@example.com");
  mocks.verify.mockResolvedValue({
    status: "authenticated",
    user: { id: actor, email: "Approved@example.com" },
  });
  mocks.createClient.mockReturnValue({ rpc: mocks.rpc });
  mocks.rpc.mockResolvedValue({ data: { status: "saved" }, error: null });
});
afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});

describe("shared setlist authorization and edits", () => {
  it("creates services with the verified actor and rejects non-admin creation", async () => {
    const req = request() as any;
    req.body = {
      teamId: id,
      date: "2026-12-24",
      type: "others",
      customLabel: "Youth gathering",
    };
    mocks.rpc.mockResolvedValueOnce({ data: id, error: null });
    const created = response();
    await createServiceSetlist(req, created as any, vi.fn());
    expect(mocks.rpc).toHaveBeenCalledWith("create_shared_service_setlist", {
      p_actor: actor,
      p_team_id: id,
      p_service_date: "2026-12-24",
      p_service_type: "others",
      p_custom_label: "Youth gathering",
    });
    expect(created.status).toHaveBeenCalledWith(201);
    mocks.rpc.mockResolvedValueOnce({ data: null, error: { code: "42501" } });
    const denied = response();
    await createServiceSetlist(req, denied as any, vi.fn());
    expect(denied.status).toHaveBeenCalledWith(403);
  });

  it("rejects invalid custom labels and dates before calling the database", async () => {
    const req = request() as any;
    req.body = {
      teamId: id,
      date: "2026-02-30",
      type: "others",
      customLabel: "",
    };
    const res = response();
    await createServiceSetlist(req, res as any, vi.fn());
    expect(res.status).toHaveBeenCalledWith(400);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("explains when a team already has an active service on that date", async () => {
    const req = request() as any;
    req.body = {
      teamId: id,
      date: "2026-12-31",
      type: "thanksgiving",
      customLabel: null,
    };
    mocks.rpc.mockResolvedValueOnce({ data: null, error: { code: "23505" } });
    const res = response();
    await createServiceSetlist(req, res as any, vi.fn());
    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ code: "SERVICE_DATE_IN_USE" });
  });
  it("opens the database-selected week and records the verified actor", async () => {
    const week = {
      id,
      team_id: "00000000-0000-4000-8000-000000000003",
      service_date: "2026-12-27",
      setlist_items: [],
    };
    const listQuery = {
      select: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({ data: week, error: null }),
    };
    const membersQuery = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({ data: [], error: null }),
    };
    mocks.rpc.mockResolvedValue({
      data: {
        setlist_id: id,
        active_service_date: "2026-12-27",
        rollover_in_ms: 12345,
      },
      error: null,
    });
    mocks.createClient.mockReturnValue({
      rpc: mocks.rpc,
      from: (table: string) =>
        table === "setlists" ? listQuery : membersQuery,
    });
    const res = response();
    await currentSetlist(request() as any, res as any, vi.fn());
    expect(mocks.rpc).toHaveBeenCalledWith("ensure_current_shared_setlist", {
      p_actor: actor,
    });
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        activeServiceDate: "2026-12-27",
        rolloverInMs: 12345,
        setlist: expect.objectContaining({ id, serviceDate: "2026-12-27" }),
      }),
    );
  });

  it("explains when an old-week edit requires an admin", async () => {
    mocks.rpc.mockResolvedValueOnce({ data: null, error: { code: "42501" } });
    const res = await call();
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ code: "WEEK_EDIT_FORBIDDEN" });
  });

  it("rejects unauthenticated and unapproved users before privileged access", async () => {
    mocks.verify.mockResolvedValueOnce({ status: "invalid" });
    expect((await call()).status).toHaveBeenCalledWith(401);
    mocks.verify.mockResolvedValueOnce({
      status: "authenticated",
      user: { id: actor, email: "other@example.com" },
    });
    expect((await call()).status).toHaveBeenCalledWith(403);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });
  it("fails closed when the server key is missing", async () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    expect((await call()).status).toHaveBeenCalledWith(503);
    expect(mocks.verify).not.toHaveBeenCalled();
  });
  it("rejects invalid locations and links", async () => {
    const invalid = request({
      field: "youtube_url",
      section: "worship",
      position: 1,
      value: "https://example.com/watch?v=abcd1234efg",
      expected: null,
      confirmed: false,
    } as any);
    expect((await call(invalid)).status).toHaveBeenCalledWith(400);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("uses the verified actor and returns the database warning", async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: { status: "confirmation_required", count: 3, field: "song" },
      error: null,
    });
    const res = await call();
    expect(mocks.rpc).toHaveBeenCalledWith(
      "edit_shared_setlist_with_week_access",
      {
        p_actor: actor,
        p_setlist_id: id,
        p_field: "song",
        p_section: "worship",
        p_position: 1,
        p_value: "New",
        p_expected: "Old",
        p_confirmed: false,
      },
    );
    expect(res.json).toHaveBeenCalledWith({
      status: "confirmation_required",
      count: 3,
      field: "song",
    });
  });
  it("returns conflicts without overwriting", async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: { status: "conflict" },
      error: null,
    });
    const res = await call();
    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ status: "conflict" });
  });
});

describe("upcoming service browsing", () => {
  it("includes today in Manila and sorts active services chronologically across years", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-31T16:01:00Z"));
    try {
      const query = {
        select: vi.fn().mockReturnThis(),
        is: vi.fn().mockReturnThis(),
        gte: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        range: vi.fn().mockResolvedValue({ data: [], error: null }),
      };
      mocks.createClient.mockReturnValue({ from: () => query });
      const req = { query: { upcoming: "1", offset: "100" } };
      const res = response();
      await listSetlists(req as any, res as any, vi.fn());
      expect(query.is).toHaveBeenCalledWith("deleted_at", null);
      expect(query.gte).toHaveBeenCalledWith("service_date", "2027-01-01");
      expect(query.order).toHaveBeenCalledWith("service_date", {
        ascending: true,
      });
      expect(query.range).toHaveBeenCalledWith(100, 200);
      expect(res.json).toHaveBeenCalledWith({ items: [], hasMore: false });
    } finally {
      vi.useRealTimers();
    }
  });

  it("rejects invalid upcoming filters and unapproved accounts", async () => {
    const res = response();
    await listSetlists(
      { query: { upcoming: "yes" } } as any,
      res as any,
      vi.fn(),
    );
    expect(res.status).toHaveBeenCalledWith(400);
    mocks.verify.mockResolvedValueOnce({
      status: "authenticated",
      user: { id: actor, email: "other@example.com" },
    });
    const denied = response();
    await listSetlists(
      { query: { upcoming: "1" } } as any,
      denied as any,
      vi.fn(),
    );
    expect(denied.status).toHaveBeenCalledWith(403);
  });
});

describe("service navigation", () => {
  it("finds adjacent active services using date and id for ties", async () => {
    const current = {
      id,
      service_date: "2027-01-01",
      service_type: "thanksgiving",
      custom_service_label: null,
    };
    const currentQuery = {
      select: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({ data: current, error: null }),
    };
    const adjacentQueries: any[] = [];
    mocks.createClient.mockReturnValue({
      from: () => {
        if (!adjacentQueries.length) {
          adjacentQueries.push(currentQuery);
          return currentQuery;
        }
        const query = {
          select: vi.fn().mockReturnThis(),
          is: vi.fn().mockReturnThis(),
          or: vi.fn().mockReturnThis(),
          order: vi.fn().mockReturnThis(),
          limit: vi.fn().mockReturnThis(),
          maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        };
        adjacentQueries.push(query);
        return query;
      },
    });
    const res = response();
    await serviceNeighbors({ params: { id } } as any, res as any, vi.fn());
    expect(adjacentQueries[1].or).toHaveBeenCalledWith(
      `service_date.lt.2027-01-01,and(service_date.eq.2027-01-01,id.lt.${id})`,
    );
    expect(adjacentQueries[2].or).toHaveBeenCalledWith(
      `service_date.gt.2027-01-01,and(service_date.eq.2027-01-01,id.gt.${id})`,
    );
    expect(adjacentQueries[1].is).toHaveBeenCalledWith("deleted_at", null);
    expect(res.json).toHaveBeenCalledWith({
      current: {
        id,
        serviceDate: "2027-01-01",
        serviceType: "thanksgiving",
        customServiceLabel: null,
      },
      previousId: null,
      nextId: null,
    });
  });

  it("rejects invalid ids before querying", async () => {
    const res = response();
    await serviceNeighbors(
      { params: { id: "invalid" } } as any,
      res as any,
      vi.fn(),
    );
    expect(res.status).toHaveBeenCalledWith(400);
  });
});
