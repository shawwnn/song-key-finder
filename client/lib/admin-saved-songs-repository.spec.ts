import { describe, expect, it, vi } from "vitest";

const supabaseMocks = vi.hoisted(() => ({
  from: vi.fn(),
  rpc: vi.fn(),
}));

vi.mock("@/lib/supabase", () => ({ supabase: supabaseMocks }));

import {
  createAdminRequestHash,
  createSavedSongAsAdmin,
  deleteSavedSongAsAdmin,
  dedupeSavedSongs,
  listAdminSavedSongs,
  updateSavedSongAsAdmin,
} from "./admin-saved-songs-repository";

describe("admin saved-song repository helpers", () => {
  it("creates the same fingerprint for equivalent object ordering", async () => {
    await expect(createAdminRequestHash({ b: 2, a: 1 })).resolves.toBe(await createAdminRequestHash({ a: 1, b: 2 }));
  });

  it("keeps the first row when a response contains duplicate IDs", () => {
    const first = { id: "one", songTitle: "First" } as never;
    const second = { id: "one", songTitle: "Second" } as never;
    expect(dedupeSavedSongs([first, second])).toEqual([first]);
  });

  it("deduplicates admin list rows by saved-song ID", async () => {
    const row = {
      id: "00000000-0000-4000-8000-000000000001",
      user_id: "00000000-0000-4000-8000-000000000002",
      owner_name: "Shawn Logan Angelo Lapuz",
      owner_email: "shangel.lapuz@gmail.com",
      song_title: "Blue in Green",
      artist: null,
      key_tonic: "D",
      mode: "Minor",
      source_url: null,
      created_at: "2026-12-03T00:00:00.000Z",
      updated_at: "2026-12-03T00:00:00.000Z",
    };
    supabaseMocks.rpc.mockResolvedValue({ data: [row, row], error: null });

    await expect(listAdminSavedSongs()).resolves.toHaveLength(1);
    expect(supabaseMocks.rpc).toHaveBeenCalledWith("admin_list_saved_songs_with_spelling");
  });

  it("sends a stable operation ID for an admin update", async () => {
    supabaseMocks.rpc.mockResolvedValue({
      data: {
        id: "00000000-0000-4000-8000-000000000001",
        user_id: "00000000-0000-4000-8000-000000000002",
        song_title: "Blue in Gold",
        artist: null,
        key_tonic: "D",
        mode: "Minor",
        source_url: null,
        created_at: "2026-12-03T00:00:00.000Z",
        updated_at: "2026-12-03T00:00:01.000Z",
      },
      error: null,
    });

    await updateSavedSongAsAdmin(
      "00000000-0000-4000-8000-000000000001",
      {
        songTitle: "Blue in Gold",
        artist: null,
        keyTonic: "D",
        mode: "Minor",
        sourceUrl: null,
      },
      "00000000-0000-4000-8000-000000000003",
    );

    expect(supabaseMocks.rpc).toHaveBeenCalledWith(
      "admin_update_saved_song",
      expect.objectContaining({
        p_operation_id: "00000000-0000-4000-8000-000000000003",
        p_saved_song_id: "00000000-0000-4000-8000-000000000001",
      }),
    );
  });

  it("uses one stable operation ID for an admin create", async () => {
    supabaseMocks.rpc.mockResolvedValue({
      data: {
        id: "00000000-0000-4000-8000-000000000003",
        user_id: "00000000-0000-4000-8000-000000000002",
        song_title: "Test song",
        artist: null,
        key_tonic: "C",
        mode: "Major",
        source_url: null,
        created_at: "2026-12-03T00:00:00.000Z",
        updated_at: "2026-12-03T00:00:00.000Z",
      },
      error: null,
    });

    await createSavedSongAsAdmin(
      { songTitle: "Test song", artist: null, keyTonic: "C", mode: "Major", sourceUrl: null },
      "00000000-0000-4000-8000-000000000002",
      "00000000-0000-4000-8000-000000000003",
    );

    expect(supabaseMocks.rpc).toHaveBeenCalledWith(
      "admin_create_saved_song",
      expect.objectContaining({
        p_operation_id: "00000000-0000-4000-8000-000000000003",
        p_saved_song_id: "00000000-0000-4000-8000-000000000003",
        p_idempotency_key: "00000000-0000-4000-8000-000000000003",
      }),
    );
  });

  it("returns the database replay result for an admin delete", async () => {
    supabaseMocks.rpc.mockResolvedValue({
      data: { deleted: true, replayed: true },
      error: null,
    });

    await expect(
      deleteSavedSongAsAdmin("00000000-0000-4000-8000-000000000001", "00000000-0000-4000-8000-000000000004"),
    ).resolves.toEqual({ deleted: true, replayed: true });
  });
});

it("sends the explicit spelling choice to the authorized admin operation", async () => {
  supabaseMocks.rpc.mockResolvedValue({ data: { id: "song" }, error: null });
  await updateSavedSongAsAdmin("00000000-0000-4000-8000-000000000001", {
    songTitle: "i LOVE grace", titleSpellingOverride: true, keyTonic: "C", mode: "Major",
  }, "00000000-0000-4000-8000-000000000003");
  expect(supabaseMocks.rpc).toHaveBeenCalledWith(
    "admin_update_saved_song_with_spelling", expect.objectContaining({ p_title_spelling_override: true }),
  );
});
