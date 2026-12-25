import { authorized, checkedId } from "./setlists";
import { songToolReadSchema } from "./song-tool-read-schema";

export const readSongTool = authorized(async (req, res, db) => {
  const id = checkedId(req, res);
  if (!id) return;
  const parsed = songToolReadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ code: "INVALID_SONG_TOOL" });
    return;
  }
  const input = parsed.data;
  let result;
  switch (input.action) {
    case "search":
      result = await db.rpc("search_setlist_songs", { p_setlist: id, p_query: input.query });
      break;
    case "preview":
      result = await db.rpc("read_setlist_song_previews_with_leader", { p_setlist: id, p_songs: input.songs });
      break;
    case "history":
      result = await db.rpc("read_setlist_song_history_with_leader", {
        p_setlist: id, p_song: input.song, p_limit: 20, p_offset: input.offset,
      });
      break;
    case "match":
      result = await db.rpc("match_setlist_song_version", {
        p_setlist: id, p_title: input.title, p_key: input.key, p_url: input.url,
      });
      break;
    case "leaders":
      result = await db.rpc("read_setlist_song_leaders", { p_setlist: id });
  }
  const { data, error } = result;
  if (error) throw error;
  res.json(data ?? []);
});
