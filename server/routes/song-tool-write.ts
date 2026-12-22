import { authorized, checkedId } from "./setlists";
import { songToolWriteSchema } from "./song-tool-write-schema";

export const writeSongTool = authorized(async (req, res, db, actor) => {
  const id = checkedId(req, res);
  if (!id) return;
  const parsed = songToolWriteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ code: "INVALID_SONG_TOOL" });
    return;
  }
  const input = parsed.data;
  const result = input.action === "save"
    ? await db.rpc("save_shared_setlist_song", {
        p_actor: actor, p_list: id, p_section: input.section, p_position: input.position,
        p_selection: input.selection, p_expected_item: input.expectedItem,
        p_expected_version: input.expectedVersion, p_source: input.source,
        p_leader: input.leader, p_confirmed: input.confirmed,
      })
    : input.action === "remove"
    ? await db.rpc("remove_shared_song_slot", {
        p_actor: actor, p_list: id, p_item: input.item, p_version: input.version, p_confirmed: input.confirmed,
      })
    : await db.rpc("update_shared_song_leader", {
        p_actor: actor, p_list: id, p_item: input.item, p_source: input.source,
        p_leader: input.leader, p_expected_source: input.expectedSource,
        p_expected_leader: input.expectedLeader, p_confirmed: input.confirmed,
      });
  if (result.error) {
    if (result.error.code === "23505") {
      res.status(409).json({ code: "SONG_ALREADY_IN_SETLIST" });
      return;
    }
    if (result.error.code === "42501") {
      res.status(403).json({ code: "WEEK_EDIT_FORBIDDEN" });
      return;
    }
    if (["22023", "22P02", "23503", "23514", "P0001"].includes(result.error.code)) {
      res.status(400).json({ code: "INVALID_SONG_TOOL" });
      return;
    }
    throw result.error;
  }
  res.json(result.data);
});
