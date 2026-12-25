import { expect, it } from "vitest";
import { prepareSongSelection } from "./prepare-song-selection";

it("keeps optional fields optional and distinguishes new songs", () => {
  expect(
    prepareSongSelection(" Grace ", undefined, {
      key: "",
      url: "",
      artist: "",
    }),
  ).toEqual({ title: "Grace", createNew: true });
  expect(
    prepareSongSelection("Grace", "song", {
      key: " G ",
      url: "youtu.be/abcdefghijk",
      artist: " A ",
    }),
  ).toEqual({
    title: "Grace",
    songId: "song",
    key: "G",
    artist: "A",
    youtubeUrl: "https://www.youtube.com/watch?v=abcdefghijk",
  });
});

it("rejects unsafe links before saving", () => {
  expect(() =>
    prepareSongSelection("Grace", "song", {
      key: "",
      url: "https://evil.test",
      artist: "",
    }),
  ).toThrow();
});
