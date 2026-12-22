import { readSharedSongTool } from "./shared-song-tool";

export async function matchSongVersion(
  setlistId: string,
  title: string,
  key: string,
  url: string,
) {
  if (!key || !url) return [];
  const data = await readSharedSongTool<{ song_id: string; version_id: string }[]>(setlistId, {
    action: "match", title, key, url,
  });
  return ((data ?? []) as { song_id: string; version_id: string }[]).map(
    (row) => ({
      songId: row.song_id,
      versionId: row.version_id,
    }),
  );
}
