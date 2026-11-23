import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase", () => ({
  supabase: null,
}));

import {
  SavedSongsUnavailableError,
  listSavedSongs,
} from "./saved-songs-repository";

describe("saved-song repository configuration", () => {
  it("fails truthfully when Supabase has not been configured", async () => {
    await expect(listSavedSongs()).rejects.toBeInstanceOf(SavedSongsUnavailableError);
  });
});
