import { describe, it, expect } from "vitest";
import { validateSongUrl } from "./validate-song-url";

describe("validateSongUrl", () => {
  it("treats blank input as empty", () => {
    expect(validateSongUrl("   ")).toEqual({ status: "empty" });
  });

  it("rejects text that is not a URL", () => {
    expect(validateSongUrl("not a link")).toEqual({ status: "invalid" });
    expect(validateSongUrl("hello")).toEqual({ status: "invalid" });
  });

  it("accepts standard YouTube watch links with or without a protocol", () => {
    expect(
      validateSongUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
    ).toEqual({ status: "valid", videoId: "dQw4w9WgXcQ" });
    expect(validateSongUrl("youtube.com/watch?v=dQw4w9WgXcQ&t=42")).toEqual({
      status: "valid",
      videoId: "dQw4w9WgXcQ",
    });
  });

  it("accepts youtu.be and shorts links", () => {
    expect(validateSongUrl("https://youtu.be/dQw4w9WgXcQ")).toEqual({
      status: "valid",
      videoId: "dQw4w9WgXcQ",
    });
    expect(
      validateSongUrl("https://www.youtube.com/shorts/dQw4w9WgXcQ"),
    ).toEqual({ status: "valid", videoId: "dQw4w9WgXcQ" });
  });

  it("rejects YouTube links that do not point to a single video", () => {
    expect(validateSongUrl("https://www.youtube.com/")).toEqual({
      status: "invalid",
    });
    expect(validateSongUrl("https://www.youtube.com/watch?v=short")).toEqual({
      status: "invalid",
    });
  });

  it("reports valid URLs from other hosts as unsupported", () => {
    expect(validateSongUrl("https://open.spotify.com/track/abc")).toEqual({
      status: "unsupported",
      host: "open.spotify.com",
    });
  });
});
