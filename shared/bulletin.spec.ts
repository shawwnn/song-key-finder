import { describe, expect, it } from "vitest";
import { bulletinChangeSchema } from "./bulletin";

const change = {
  id: "setlists-2026-12",
  feature: "setlists",
  kind: "improved",
  title: "Browse earlier setlists",
  description: "Move between weeks to find earlier services.",
};

describe("bulletin change", () => {
  it("accepts a user facing change", () => {
    expect(bulletinChangeSchema.parse(change)).toEqual(change);
  });

  it("rejects invalid IDs and unexpected fields", () => {
    expect(bulletinChangeSchema.safeParse({ ...change, id: "../x" }).success).toBe(false);
    expect(bulletinChangeSchema.safeParse({ ...change, status: "published" }).success).toBe(false);
  });
});
