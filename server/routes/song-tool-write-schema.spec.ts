import { expect, it } from "vitest";
import { songToolWriteSchema } from "./song-tool-write-schema";

const base = {
  action: "save", section: "praise", position: 1, selection: { title: "Grace" },
  expectedItem: null, expectedVersion: null, source: null, leader: null, confirmed: false,
};
it("accepts optional song details and rejects unsafe links and actors", () => {
  expect(songToolWriteSchema.safeParse(base).success).toBe(true);
  expect(songToolWriteSchema.safeParse({
    ...base, selection: { title: "Grace", youtubeUrl: "https://example.com/video" },
  }).success).toBe(false);
  expect(songToolWriteSchema.safeParse({ ...base, actor: "someone" }).success).toBe(false);
  expect(songToolWriteSchema.safeParse({ ...base, position: 3 }).success).toBe(false);
});

it("accepts an explicit spelling choice", () => {
  expect(songToolWriteSchema.safeParse({
    ...base, selection: { title: "i LOVE grace", titleSpellingOverride: true },
  }).success).toBe(true);
  expect(songToolWriteSchema.safeParse({
    ...base, selection: { title: "Grace", titleSpellingOverride: "true" },
  }).success).toBe(false);
});
