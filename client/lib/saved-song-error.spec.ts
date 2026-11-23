import { describe, expect, it } from "vitest";
import { z } from "zod";
import { savedSongErrorFeedback } from "./saved-song-error";
import { SavedSongsRequestError } from "./saved-songs-repository";

describe("saved-song failure details", () => {
  it("identifies invalid fields without exposing input", () => {
    const parsed = z.object({ artist: z.string() }).safeParse({ artist: null });
    if (parsed.success) throw new Error("Expected validation failure");
    expect(savedSongErrorFeedback(parsed.error)).toBe("Could not save: check Artist. [VALIDATION]");
  });
  it("does not expose unexpected exception messages or unsafe database codes", () => {
    expect(savedSongErrorFeedback(new Error("private token"))).toBe("An unexpected error interrupted saving. Try again. [UNEXPECTED]");
    expect(savedSongErrorFeedback(new SavedSongsRequestError("private row", "private token"))).toBe("The database could not save your song. Try again. [DATABASE]");
  });
});
