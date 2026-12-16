import { expect, it } from "vitest";
import { MOCK_WEEKLY_SETLIST } from "./mock-weekly-setlist";
import { formatSetlistMessage } from "./setlist-message";

it("lists approved songs in order with the key and link when available", () => {
  const { praise, worship } = MOCK_WEEKLY_SETLIST;
  expect(formatSetlistMessage([...praise.slots, ...worship.slots])).toBe(
    "Lift Our Voices\nQuiet in Your Presence — G — https://youtu.be/abc123def45\nYour Faithfulness — D",
  );
});

it("keeps a link without a key and omits open slots", () => {
  const youtubeUrl = "https://youtu.be/abc123def45";
  expect(formatSetlistMessage([null, { title: "Song", youtubeUrl }])).toBe(
    `Song — ${youtubeUrl}`,
  );
  expect(formatSetlistMessage([null, null])).toBe("");
});
