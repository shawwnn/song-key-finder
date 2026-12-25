import { expect, it } from "vitest";
import {
  formatSetlistMessage,
  hasSetlistContent,
  type SetlistMessage,
} from "./setlist-message";

const empty: SetlistMessage = {
  serviceDate: "2026-12-27",
  serviceLabel: "Sunday celebration",
  praise: { leader: null, slots: [] },
  worship: { leader: null, slots: [] },
};

it("includes assigned leaders even before songs are selected", () => {
  expect(
    formatSetlistMessage({
      ...empty,
      praise: { leader: { name: "Rara" }, slots: [] },
      worship: { leader: { name: "Kiro" }, slots: [] },
    }),
  ).toBe(
    [
      "Sunday celebration",
      "December 27, 2026",
      "",
      "PRAISE",
      "Leader: Rara",
      "Songs: Pending",
      "",
      "WORSHIP",
      "Leader: Kiro",
      "Songs: Pending",
    ].join("\n"),
  );
});

it("formats partial sections, missing leaders and optional details", () => {
  expect(
    formatSetlistMessage({
      ...empty,
      serviceLabel: "Midweek service",
      praise: {
        leader: null,
        slots: [
          { title: "First" },
          null,
          { title: "Second", key: "G", youtubeUrl: "https://youtu.be/example" },
        ],
      },
      worship: {
        leader: { name: "Kiro" },
        slots: [
          { title: "Third", youtubeUrl: "https://youtu.be/third" },
          { title: "Fourth", key: "Am" },
        ],
      },
    }),
  ).toBe(
    [
      "Midweek service",
      "December 27, 2026",
      "",
      "PRAISE",
      "Leader: To be assigned",
      "1. First",
      "2. Second — G",
      "   https://youtu.be/example",
      "",
      "WORSHIP",
      "Leader: Kiro",
      "1. Third",
      "   https://youtu.be/third",
      "2. Fourth — Am",
    ].join("\n"),
  );
});

it("labels samples and detects whether there is anything to copy", () => {
  expect(formatSetlistMessage({ ...empty, sample: true })).toMatch(
    /^Sample setlist\n/,
  );
  expect(hasSetlistContent(empty)).toBe(false);
  expect(
    hasSetlistContent({
      ...empty,
      worship: { leader: null, slots: [{ title: "Song" }] },
    }),
  ).toBe(true);
  expect(
    hasSetlistContent({
      ...empty,
      praise: { leader: { name: "Rara" }, slots: [] },
    }),
  ).toBe(true);
});
