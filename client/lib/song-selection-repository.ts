import { supabase } from "@/lib/supabase";
import type { SongHistoryEntry, SongMatch } from "./song-selection";

type HistoryRow = {
  item_id: string;
  song_id: string;
  version_id: string | null;
  service_date: string;
  section: "praise" | "worship";
  section_leader: string | null;
  song_leader: string | null;
  service_key: string | null;
  youtube_url: string | null;
  artist: string | null;
};

function historyEntry(row: HistoryRow): SongHistoryEntry {
  return {
    itemId: row.item_id,
    songId: row.song_id,
    versionId: row.version_id,
    serviceDate: row.service_date,
    section: row.section,
    sectionLeader: row.section_leader,
    songLeader: row.song_leader ?? null,
    key: row.service_key,
    youtubeUrl: row.youtube_url,
    artist: row.artist,
  };
}

export async function searchSongMatches(
  setlistId: string,
  query: string,
): Promise<SongMatch[]> {
  if (!supabase) throw new Error("Song search is unavailable.");
  const { data, error } = await supabase.rpc("search_setlist_songs", {
    p_setlist: setlistId,
    p_query: query,
  });
  if (error) throw new Error("Song search failed.");
  const rows = (data ?? []) as {
    song_id: string;
    title: string;
    match_kind: SongMatch["kind"];
  }[];
  if (!rows.length) return [];
  const { data: previews, error: previewError } = await supabase.rpc(
    "read_setlist_song_previews_with_leader",
    {
      p_setlist: setlistId,
      p_songs: rows.map((row) => row.song_id),
    },
  );
  if (previewError) throw new Error("Song previews could not be loaded.");
  const bySong = new Map(
    ((previews as HistoryRow[] | null) ?? []).map((row) => [
      row.song_id,
      historyEntry(row),
    ]),
  );
  return rows.map((row) => ({
    songId: row.song_id,
    title: row.title,
    kind: row.match_kind,
    preview: bySong.get(row.song_id) ?? null,
  }));
}

export async function readSongHistory(
  setlistId: string,
  songId: string,
  offset = 0,
): Promise<SongHistoryEntry[]> {
  if (!supabase) throw new Error("Song history is unavailable.");
  const { data, error } = await supabase.rpc("read_setlist_song_history_with_leader", {
    p_setlist: setlistId,
    p_song: songId,
    p_limit: 20,
    p_offset: offset,
  });
  if (error) throw new Error("Song history could not be loaded.");
  return ((data ?? []) as HistoryRow[]).map(historyEntry);
}
