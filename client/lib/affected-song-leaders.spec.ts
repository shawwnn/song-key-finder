import { expect, it } from "vitest";
import type { SetlistSong } from "@shared/weekly-setlist-edit";
import { affectedSongLeaders } from "./affected-song-leaders";

const song = (title: string, source: "suggested" | "manual"): SetlistSong => ({
  songId: title, title, songLeader: { memberId: "myra", name: "Myra", source },
});

it("lists only inherited songs whose leader will change", () => {
  const joy = song("Joy", "suggested");
  const manual = song("Grace", "manual");
  expect(affectedSongLeaders({ leader: null, slots: [joy, manual] }, "ana")).toEqual([joy]);
  expect(affectedSongLeaders({ leader: null, slots: [joy, manual] }, "myra")).toEqual([]);
});

it("handles empty slots, unknown attribution and clearing", () => {
  const joy = song("Joy", "suggested");
  const unknown = { songId: "old", title: "Old" };
  expect(affectedSongLeaders({ leader: null, slots: [null, unknown] }, null)).toEqual([]);
  expect(affectedSongLeaders({ leader: null, slots: [joy, null] }, null)).toEqual([joy]);
  expect(affectedSongLeaders({ leader: null, slots: [joy, song("Hope", "suggested")] }, "ana")).toHaveLength(2);
});
