import type { Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { createBulletinIngest } from "./ingest";

const token = "a".repeat(32);
const payload = {
  commit: "a".repeat(40),
  change: { id: "setlists-1", feature: "setlists", kind: "new", title: "Setlists", description: "Plan services." },
};

async function invoke(authorization: string, body: unknown, insert = vi.fn(async () => {})) {
  let status = 200;
  const req = { header: () => authorization, body } as unknown as Request;
  const res = {
    status(value: number) { status = value; return this; },
    json() { return this; },
  } as unknown as Response;
  await createBulletinIngest(insert, () => token)(req, res, () => {});
  return { status, insert };
}

describe("bulletin ingestion", () => {
  it("rejects missing credentials and invalid changes", async () => {
    expect((await invoke("", payload)).status).toBe(401);
    expect((await invoke(`Bearer ${token}`, {})).status).toBe(400);
  });

  it("accepts a valid draft and reports storage failures", async () => {
    const result = await invoke(`Bearer ${token}`, payload);
    expect(result.status).toBe(200);
    expect(result.insert).toHaveBeenCalledWith(payload.change, payload.commit);
    const failing = vi.fn(async () => { throw new Error("offline"); });
    expect((await invoke(`Bearer ${token}`, payload, failing)).status).toBe(503);
  });
});
