import { expect, it } from "vitest";
import { songToolReadSchema } from "./song-tool-read-schema";

it("accepts bounded song queries and rejects unknown operations", () => {
  expect(songToolReadSchema.safeParse({ action: "search", query: "Grace" }).success).toBe(true);
  expect(songToolReadSchema.safeParse({ action: "search", query: "x".repeat(201) }).success).toBe(false);
  expect(songToolReadSchema.safeParse({ action: "leaders", actor: "other" }).success).toBe(false);
  expect(songToolReadSchema.safeParse({ action: "rpc", query: "anything" }).success).toBe(false);
});

it("rejects unbounded history and invalid song identifiers", () => {
  expect(songToolReadSchema.safeParse({ action: "history", song: "bad", offset: 0 }).success).toBe(false);
  expect(songToolReadSchema.safeParse({ action: "preview", songs: Array(51).fill("bad") }).success).toBe(false);
});
