from client import rpc, uid

args = {"p_setlist": uid(6), "p_section": "praise", "p_position": 2, "p_song": None,
        "p_title": "New Grace", "p_key": "G", "p_url": "https://youtu.be/abcdefghijk",
        "p_artist": "Sample", "p_version": None, "p_create_new": False,
        "p_source": "manual", "p_leader": uid(11)}
slot = rpc("save_setlist_song_with_leader", args, 1)
assert rpc("save_setlist_song_with_leader", args, 1) == slot
matches = rpc("search_setlist_songs", {"p_setlist": uid(6), "p_query": "New Grace"}, 1)
assert len(matches) == 1
history = rpc("read_setlist_song_history_with_leader",
              {"p_setlist": uid(6), "p_song": matches[0]["song_id"], "p_limit": 10, "p_offset": 0}, 1)
assert any(row["item_id"] == slot and row["song_leader"] == "Singer A" for row in history)
print("REST save, idempotency, search and leader history passed")

concerns = rpc("admin_read_song_duplicates", {"p_offset": 0}, 3)
concern = next(c for c in concerns if {c["song_a"], c["song_b"]} == {uid(8), uid(40)})
preview = rpc("admin_song_duplicate_preview", {"p_concern": concern["concern_id"]}, 3)
merge = {"p_concern": concern["concern_id"], "p_keep": uid(8), "p_token": "stale"}
assert rpc("admin_merge_songs", merge, 3, 400)["message"] == "MERGE_PREVIEW_CHANGED"
merge["p_token"] = preview["token"]
assert rpc("admin_merge_songs", merge, 3) == uid(8)
rpc("admin_correct_song_leader", {"p_setlist": uid(42), "p_item": uid(43), "p_leader": uid(11), "p_note": None}, 3)
history = rpc("read_setlist_song_history_with_leader",
              {"p_setlist": uid(6), "p_song": uid(8), "p_limit": 10, "p_offset": 0}, 1)
assert any(row["item_id"] == uid(43) and row["song_leader"] == "Singer A" for row in history)
assert all(row["song_id"] != uid(40) for row in rpc("search_setlist_songs",
    {"p_setlist": uid(6), "p_query": "Audit Song"}, 1))
assert any(row["action"] == "merged" for row in rpc("admin_read_song_audit", {"p_offset": 0}, 3))
print("REST guarded merge, correction, archived search and audit passed")
